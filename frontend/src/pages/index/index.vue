<template>
  <view class="page">
    <!-- Header -->
    <view class="header">
      <text class="title">今日菜单</text>
      <text class="subtitle">选一道菜，开始今天的美食之旅</text>
    </view>

    <!-- Category Tabs -->
    <scroll-view scroll-x class="category-tabs">
      <view
        v-for="cat in categories"
        :key="cat"
        class="tab-item"
        :class="{ active: activeCategory === cat }"
        @tap="activeCategory = cat"
      >
        <text class="tab-text">{{ cat }}</text>
      </view>
    </scroll-view>

    <!-- Dish Grid -->
    <view class="dish-grid">
      <view v-for="i in 6" :key="i" class="dish-card">
        <view class="dish-image" />
        <view class="dish-info">
          <view class="dish-name-skeleton" />
          <view class="dish-meta-skeleton" />
        </view>
      </view>
    </view>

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

const categories = ['全部', '荤菜', '素菜', '汤', '主食']
const activeCategory = ref('全部')

function goCreateOrder() {
  uni.navigateTo({ url: '/pages/order/create' })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding-bottom: 120rpx;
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

.dish-grid {
  display: flex;
  flex-wrap: wrap;
  padding: 0 20rpx;
}

.dish-card {
  width: calc(50% - 20rpx);
  margin: 10rpx;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.dish-image {
  width: 100%;
  height: 240rpx;
  background-color: #f0f0f0;
}

.dish-info {
  padding: 20rpx;
}

.dish-name-skeleton {
  width: 60%;
  height: 28rpx;
  background-color: #f0f0f0;
  border-radius: 8rpx;
  margin-bottom: 12rpx;
}

.dish-meta-skeleton {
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
