<template>
  <view
    class="home"
    :style="{ paddingTop: statusBarHeight + 'px' }"
  >
    <view class="header">
      <CoupleAvatars />
      <view class="header-text">
        <text class="header-title">今天吃什么呀</text>
        <text class="header-names">{{ kitchenName }}</text>
      </view>
    </view>

    <!-- 正在进行的这一餐 -->
    <view
      v-if="meal.currentOrder"
      class="current-meal"
    >
      <MealCard
        :order="meal.currentOrder"
        :current-user-id="userStore.profile?.userId ?? 0"
        @select="goOrder"
      />
    </view>

    <view class="menu">
      <!-- 左侧分类 -->
      <scroll-view
        scroll-y
        class="sidebar"
      >
        <view
          v-for="(section, index) in sections"
          :key="section.name"
          class="tab-item"
          :class="{ active: index === activeSection }"
          @tap="goSection(index)"
        >
          <text>{{ section.name }}</text>
        </view>
        <view
          class="add-dish"
          @tap="goAddDish"
        >
          <text>+ 加菜</text>
        </view>
      </scroll-view>

      <!-- 右侧菜品 -->
      <scroll-view
        scroll-y
        scroll-with-animation
        :show-scrollbar="false"
        class="dish-scroll"
        :scroll-into-view="scrollTarget"
        refresher-enabled
        :refresher-triggered="refreshing"
        @refresherrefresh="onRefresh"
        @scroll="onScroll"
      >
        <EmptyState
          v-if="!dishes.length"
          :text="loading ? '加载中...' : emptyText"
        />
        <view
          v-for="(section, index) in sections"
          :id="`section-${index}`"
          :key="section.name"
          class="dish-section"
        >
          <text class="section-name">{{ section.name }}</text>
          <DishCard
            v-for="dish in section.dishes"
            :key="dish.dishId"
            :dish="dish"
            :pickable="meal.canPick"
            @select="goDetail(dish.dishId)"
          />
        </view>
        <view
          class="list-end"
          :style="{ minHeight: endSpace + 'px' }"
        />
      </scroll-view>
    </view>

    <!-- 已提交的订单进度在上方的卡片里，不用再占底部 -->
    <CartBar
      v-if="meal.canPick"
      above-tab-bar
    />
  </view>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getDishes } from '../../api/dish'
import type { DishItem } from '../../api/dish'
import CartBar from '../../components/CartBar.vue'
import CoupleAvatars from '../../components/CoupleAvatars.vue'
import DishCard from '../../components/DishCard.vue'
import EmptyState from '../../components/EmptyState.vue'
import MealCard from '../../components/MealCard.vue'
import { useCartStore } from '../../stores/cart'
import { useMealStore } from '../../stores/meal'
import { useUserStore } from '../../stores/user'
import { DISH_CATEGORIES } from '../../utils/dish'
import { statusBarHeight } from '../../utils/layout'
import { usePolling } from '../../utils/polling'

const userStore = useUserStore()
const cart = useCartStore()
const meal = useMealStore()

const dishes = ref<DishItem[]>([])
const loading = ref(false)
const refreshing = ref(false)
const emptyText = ref('')

const kitchenName = computed(() => {
  const me = userStore.profile?.nickname ?? ''
  return userStore.partner ? `${me} 和 ${userStore.partner.nickname} 的小厨房` : `${me} 的小厨房`
})

/** 按分类分组，没有菜的分类不显示 */
const sections = computed(() =>
  DISH_CATEGORIES
    .map((name) => ({ name, dishes: dishes.value.filter((d) => d.category === name) }))
    .filter((s) => s.dishes.length > 0)
)

async function fetchDishes() {
  // 未登录时由 App.vue 跳转登录页，这里不必再发请求
  if (!userStore.isLoggedIn()) return
  loading.value = true
  try {
    const res = await getDishes()
    if (res.success && res.data) {
      dishes.value = res.data
      cart.sync(res.data)
    }
    emptyText.value = res.success ? '还没有菜品，点左边「加菜」添加吧' : res.message || '加载失败'
  } catch {
    emptyText.value = '加载失败，请下拉重试'
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

async function refreshMeal() {
  if (userStore.isLoggedIn()) await meal.refresh()
}

usePolling(refreshMeal)

// 左侧分类和右侧列表联动
const activeSection = ref(0)
const scrollTarget = ref('')
/** 每个分类在列表里的起始位置，单位 px */
let sectionTops: number[] = []
/** 列表末尾的留白，让最后一个分类也能滚到顶部，否则左侧选中的分类会停在前面 */
const endSpace = ref(0)
let scrollTop = 0
/** 点击分类后列表会自动滚动，这段时间内不要反过来改变选中的分类 */
let jumpingUntil = 0

interface Rect {
  top: number
  height: number
}

function measureSections() {
  uni.createSelectorQuery()
    .select('.dish-scroll').boundingClientRect()
    .selectAll('.dish-section').boundingClientRect()
    .exec((result) => {
      const [box, rects] = result as [Rect | null, Rect[] | null]
      if (!box || !rects) return
      sectionTops = rects.map((r) => r.top - box.top + scrollTop)
      endSpace.value = rects.length ? Math.max(0, box.height - rects[rects.length - 1].height) : 0
    })
}

// 上方的订单卡片出现或消失时，列表高度也会变
watch([sections, () => !!meal.currentOrder], async () => {
  activeSection.value = Math.min(activeSection.value, Math.max(0, sections.value.length - 1))
  await nextTick()
  measureSections()
})

function onScroll(e: { detail: { scrollTop: number } }) {
  scrollTop = e.detail.scrollTop
  if (Date.now() < jumpingUntil || sectionTops.length === 0) return
  let current = 0
  sectionTops.forEach((top, index) => {
    if (top <= scrollTop + 20) current = index
  })
  activeSection.value = current
}

async function goSection(index: number) {
  jumpingUntil = Date.now() + 800
  activeSection.value = index
  // 目标没变时不会再次滚动，先清空
  scrollTarget.value = ''
  await nextTick()
  scrollTarget.value = `section-${index}`
}

function onRefresh() {
  refreshing.value = true
  fetchDishes()
  refreshMeal().catch(() => {})
}

function goDetail(dishId: number) {
  uni.navigateTo({ url: `/pages/dish/detail?id=${dishId}` })
}

function goOrder(orderId: number) {
  uni.navigateTo({ url: `/pages/order/detail?id=${orderId}` })
}

function goAddDish() {
  uni.navigateTo({ url: '/pages/dish/edit' })
}

onShow(() => {
  fetchDishes()
  // 菜单是主要内容，这一餐的进度加载失败时不打扰用户，等下次刷新
  refreshMeal().catch(() => {})
  // 另一半可能刚加入或改了昵称
  if (userStore.isLoggedIn()) userStore.refreshPartner().catch(() => {})
})
</script>

<style scoped>
.home {
  box-sizing: border-box;
  /* 固定高度，让左右两栏各自滚动；--window-* 为 H5 的导航栏和 tabBar 高度 */
  height: calc(100vh - var(--window-top) - var(--window-bottom));
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, var(--wash-deep) 0, var(--wash) 200rpx, var(--bg) 460rpx);
}

.header {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx 28rpx 24rpx;
  /* #ifdef MP-WEIXIN */
  /* 让出右上角的胶囊按钮 */
  padding-top: 8rpx;
  padding-right: 220rpx;
  /* #endif */
}

.header-text {
  flex: 1;
  min-width: 0;
}

.header-title,
.header-names {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-title {
  font-size: 38rpx;
  font-weight: 700;
  line-height: 1.3;
  color: var(--ink);
}

.header-names {
  margin-top: 2rpx;
  font-size: 23rpx;
  color: var(--ink-2);
}

.current-meal {
  padding: 0 24rpx 20rpx;
}

.menu {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background-color: var(--surface);
  border-radius: 36rpx 36rpx 0 0;
}

.sidebar {
  flex-shrink: 0;
  width: 164rpx;
  height: 100%;
  background-color: var(--fill);
}

.tab-item {
  position: relative;
  padding: 34rpx 0;
  font-size: 27rpx;
  text-align: center;
  color: var(--ink-2);
}

.tab-item.active {
  font-weight: 700;
  color: var(--ink);
  background-color: var(--surface);
}

.tab-item.active::before {
  position: absolute;
  top: 50%;
  left: 0;
  width: 8rpx;
  height: 36rpx;
  margin-top: -18rpx;
  content: '';
  background-color: var(--highlight);
  border-radius: 0 8rpx 8rpx 0;
}

.add-dish {
  padding: 34rpx 0;
  font-size: 26rpx;
  font-weight: 600;
  text-align: center;
  color: var(--accent);
}

.dish-scroll {
  box-sizing: border-box;
  flex: 1;
  width: 0;
  height: 100%;
  padding: 0 24rpx;
}

.dish-section {
  padding-top: 24rpx;
}

.section-name {
  display: block;
  margin-bottom: 4rpx;
  font-size: 25rpx;
  font-weight: 600;
  color: var(--ink-3);
}

/* 避开底部的购物车 */
.list-end {
  height: 180rpx;
}
</style>
