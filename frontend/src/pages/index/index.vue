<template>
  <view class="page">
    <!-- Header -->
    <view class="header">
      <text class="title">今日菜单</text>
      <text class="subtitle">选一道菜，开始今天的美食之旅</text>
    </view>

    <!-- Category Tabs -->
    <scroll-view
      scroll-x
      class="category-tabs"
    >
      <view
        v-for="cat in categories"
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
        text="还没有菜品，快去添加一道吧"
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
            @tap="goDetail(dish.dishId)"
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

const categories = ['全部', '荤菜', '素菜', '汤', '主食']
const activeCategory = ref('全部')
const dishes = ref<DishItem[]>([])
const loading = ref(false)
const refreshing = ref(false)

async function fetchDishes() {
  loading.value = true
  try {
    const res = await getDishes(activeCategory.value)
    if (res.success && res.data) {
      dishes.value = res.data
    }
  } catch {
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
    refreshing.value = false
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

function goCreateOrder() {
  uni.navigateTo({ url: '/pages/order/create' })
}

onShow(() => {
  fetchDishes()
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.header {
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

.category-tabs {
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
  padding-bottom: 140rpx;
}

.dish-grid {
  display: flex;
  flex-wrap: wrap;
  padding: 0 20rpx;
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
