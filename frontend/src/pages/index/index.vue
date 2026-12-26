<template>
  <view class="page">
    <!-- Header -->
    <view class="header">
      <view class="header-text">
        <text class="title">今日菜单</text>
        <text class="subtitle">选一道菜，开始今天的美食之旅</text>
      </view>
      <view
        class="add-dish"
        @tap="goAddDish"
      >
        <text class="add-dish-text">+ 加菜</text>
      </view>
    </view>

    <!-- Category Tabs -->
    <scroll-view
      scroll-x
      class="category-tabs"
    >
      <view
        v-for="cat in CATEGORY_TABS"
        :key="cat"
        class="tab-item"
        :class="{ active: activeCategory === cat }"
        @tap="switchCategory(cat)"
      >
        <text class="tab-text">{{ cat }}</text>
      </view>
    </scroll-view>

    <!-- Dish List with pull-to-refresh -->
    <scroll-view
      scroll-y
      class="dish-scroll"
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
    >
      <!-- Loading -->
      <view
        v-if="loading && !dishes.length"
        class="dish-grid"
      >
        <view
          v-for="i in 6"
          :key="i"
          class="dish-card-skeleton"
        >
          <view class="skeleton-image" />
          <view class="skeleton-info">
            <view class="skeleton-name" />
            <view class="skeleton-meta" />
          </view>
        </view>
      </view>

      <!-- Empty state -->
      <EmptyState
        v-else-if="!loading && !dishes.length"
        icon="🍽️"
        :text="emptyText"
      />

      <!-- Dish Grid -->
      <view
        v-else
        class="dish-grid"
      >
        <view
          v-for="dish in dishes"
          :key="dish.dishId"
          class="dish-card-wrap"
        >
          <DishCard
            :dish="dish"
            @select="goDetail(dish.dishId)"
          />
        </view>
      </view>
    </scroll-view>

    <!-- Floating Action Button -->
    <view
      class="fab"
      @tap="goCreateOrder"
    >
      <text class="fab-icon">+</text>
      <text class="fab-text">下单</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getDishes } from '../../api/dish'
import type { DishItem } from '../../api/dish'
import DishCard from '../../components/DishCard.vue'
import EmptyState from '../../components/EmptyState.vue'
import { useUserStore } from '../../stores/user'
import { CATEGORY_TABS } from '../../utils/dish'

const userStore = useUserStore()

const activeCategory = ref('全部')
const dishes = ref<DishItem[]>([])
const loading = ref(false)
const refreshing = ref(false)
const emptyText = ref('')
let latestRequest = 0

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

function switchCategory(cat: string) {
  if (activeCategory.value === cat) return
  activeCategory.value = cat
  fetchDishes()
}

function onRefresh() {
  refreshing.value = true
  fetchDishes()
}

function goDetail(dishId: number) {
  uni.navigateTo({ url: `/pages/dish/detail?id=${dishId}` })
}

function goAddDish() {
  uni.navigateTo({ url: '/pages/dish/edit' })
}

function goCreateOrder() {
  uni.navigateTo({ url: '/pages/order/create' })
}

onShow(() => {
  fetchDishes()
})
</script>

<style scoped>
.page {
  /* 固定高度，让列表在 scroll-view 内部滚动，下拉刷新才能生效；--window-* 为 H5 的导航栏和 tabBar 高度 */
  height: calc(100vh - var(--window-top) - var(--window-bottom));
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.header {
  display: flex;
  align-items: center;
  padding: 30rpx;
  background-color: #fff;
  margin-bottom: 2rpx;
}

.title {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 8rpx;
}

.subtitle {
  font-size: 26rpx;
  color: #999;
  display: block;
}

.header-text {
  flex: 1;
}

.add-dish {
  flex-shrink: 0;
  padding: 12rpx 28rpx;
  border: 2rpx solid #ff6b81;
  border-radius: 32rpx;
}

.add-dish-text {
  font-size: 26rpx;
  color: #ff6b81;
}

.category-tabs {
  box-sizing: border-box;
  white-space: nowrap;
  background-color: #fff;
  padding: 20rpx 30rpx;
  margin-bottom: 20rpx;
}

.tab-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12rpx 30rpx;
  margin-right: 16rpx;
  border-radius: 30rpx;
  background-color: #f5f5f5;
}

.tab-item.active {
  background-color: #fff0f3;
}

.tab-item.active .tab-text {
  color: #ff6b81;
  font-weight: bold;
}

.tab-text {
  font-size: 26rpx;
  color: #666;
}

.dish-scroll {
  flex: 1;
  min-height: 0;
}

.dish-grid {
  display: flex;
  flex-wrap: wrap;
  /* 底部留白避开悬浮按钮 */
  padding: 0 20rpx 140rpx;
}

.dish-card-wrap {
  width: calc(50% - 20rpx);
  margin: 10rpx;
}

/* Skeleton styles */
.dish-card-skeleton {
  width: 100%;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.skeleton-image {
  width: 100%;
  height: 240rpx;
  background-color: #f0f0f0;
}

.skeleton-info {
  padding: 20rpx;
}

.skeleton-name {
  width: 60%;
  height: 28rpx;
  background-color: #f0f0f0;
  border-radius: 8rpx;
  margin-bottom: 12rpx;
}

.skeleton-meta {
  width: 80%;
  height: 22rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
}

.fab {
  position: fixed;
  right: 40rpx;
  bottom: 200rpx;
  width: 110rpx;
  height: 110rpx;
  background-color: #ff6b81;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 20rpx rgba(255, 107, 129, 0.4);
}

.fab-icon {
  font-size: 40rpx;
  color: #fff;
  line-height: 1;
}

.fab-text {
  font-size: 20rpx;
  color: #fff;
  margin-top: 2rpx;
}
</style>
