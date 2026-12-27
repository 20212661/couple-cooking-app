<template>
  <view class="home">
    <view class="header">
      <text class="ui-h1">今天吃什么</text>
      <text
        class="add-dish"
        @tap="goAddDish"
      >
        + 加菜
      </text>
    </view>

    <scroll-view
      scroll-y
      class="dish-scroll"
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
    >
      <!-- 正在进行的这一餐 -->
      <view
        v-if="currentOrder"
        class="current-meal"
      >
        <MealCard
          :order="currentOrder"
          :current-user-id="userStore.profile?.userId ?? 0"
          @select="goOrder"
        />
      </view>

      <view class="tabs">
        <CategoryTabs
          :active="activeCategory"
          @select="switchCategory"
        />
      </view>

      <EmptyState
        v-if="!dishes.length"
        :text="loading ? '加载中...' : emptyText"
      />
      <view
        v-else
        class="dish-list"
      >
        <view
          v-for="dish in dishes"
          :key="dish.dishId"
          class="dish-row"
        >
          <DishCard
            :dish="dish"
            @select="goDetail(dish.dishId)"
          />
        </view>
      </view>
    </scroll-view>

    <!-- 有进行中的订单时不能再下单，入口换成上面的卡片 -->
    <view
      v-if="orderLoaded && !currentOrder"
      class="fab-wrap"
    >
      <view
        class="ui-btn primary fab"
        @tap="goCreateOrder"
      >
        <text>开始点菜</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getDishes } from '../../api/dish'
import type { DishItem } from '../../api/dish'
import { getCurrentOrder } from '../../api/order'
import type { OrderDetail } from '../../api/order'
import CategoryTabs from '../../components/CategoryTabs.vue'
import DishCard from '../../components/DishCard.vue'
import EmptyState from '../../components/EmptyState.vue'
import MealCard from '../../components/MealCard.vue'
import { useUserStore } from '../../stores/user'
import { usePolling } from '../../utils/polling'

const userStore = useUserStore()

const activeCategory = ref('全部')
const dishes = ref<DishItem[]>([])
const loading = ref(false)
const refreshing = ref(false)
const emptyText = ref('')
let latestRequest = 0

const currentOrder = ref<OrderDetail | null>(null)
const orderLoaded = ref(false)

async function fetchDishes() {
  // 未登录时由 App.vue 跳转登录页，这里不必再发请求
  if (!userStore.isLoggedIn()) return

  // 快速切换分类时，丢弃先发后到的旧响应
  const requestId = ++latestRequest
  loading.value = true
  try {
    const res = await getDishes(activeCategory.value)
    if (requestId !== latestRequest) return
    dishes.value = res.data ?? []
    emptyText.value = res.success ? '还没有菜品，点右上角「加菜」添加吧' : res.message || '加载失败'
  } catch {
    if (requestId !== latestRequest) return
    emptyText.value = '加载失败，请下拉重试'
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    if (requestId === latestRequest) {
      loading.value = false
      refreshing.value = false
    }
  }
}

/** 菜单是主要内容，这一餐的进度加载失败时不打扰用户，等下次刷新 */
async function fetchCurrentOrder() {
  if (!userStore.isLoggedIn()) return
  const res = await getCurrentOrder()
  if (!res.success) return
  currentOrder.value = res.data ?? null
  orderLoaded.value = true
}

function refreshCurrentOrder() {
  fetchCurrentOrder().catch(() => {})
}

usePolling(fetchCurrentOrder)

function switchCategory(cat: string) {
  if (activeCategory.value === cat) return
  activeCategory.value = cat
  fetchDishes()
}

function onRefresh() {
  refreshing.value = true
  fetchDishes()
  refreshCurrentOrder()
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

function goCreateOrder() {
  uni.navigateTo({ url: '/pages/order/create' })
}

onShow(() => {
  fetchDishes()
  refreshCurrentOrder()
})
</script>

<style scoped>
.home {
  /* 固定高度，让列表在 scroll-view 内部滚动，下拉刷新才能生效；--window-* 为 H5 的导航栏和 tabBar 高度 */
  height: calc(100vh - var(--window-top) - var(--window-bottom));
  display: flex;
  flex-direction: column;
  background-color: var(--bg);
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 32rpx 24rpx;
}

.add-dish {
  padding: 16rpx 0 16rpx 32rpx;
  font-size: 28rpx;
  color: var(--accent);
}

.dish-scroll {
  flex: 1;
  min-height: 0;
}

.current-meal {
  padding: 0 32rpx 36rpx;
}

.tabs {
  padding: 0 32rpx;
}

.dish-list {
  /* 底部留白避开悬浮按钮 */
  padding: 12rpx 32rpx 160rpx;
}

.dish-row {
  border-bottom: 1px solid var(--line);
}

.dish-row:last-child {
  border-bottom: none;
}

.fab-wrap {
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(var(--window-bottom) + 32rpx);
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.fab {
  width: 320rpx;
  border-radius: 46rpx;
  pointer-events: auto;
}
</style>
