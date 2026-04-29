<template>
  <view class="page">
    <!-- Header -->
    <view class="header">
      <text class="title">我的订单</text>
    </view>

    <!-- Current Order Card -->
    <view class="section">
      <view class="section-title">
        <text class="section-title-text">当前订单</text>
      </view>
      <view class="order-card">
        <view class="order-status-bar">
          <view class="status-dot" />
          <view class="status-line" />
          <view class="status-dot inactive" />
          <view class="status-line" />
          <view class="status-dot inactive" />
          <view class="status-line" />
          <view class="status-dot inactive" />
        </view>
        <view class="order-content">
          <view class="order-placeholder-skeleton" />
          <view class="order-placeholder-skeleton short" />
        </view>
      </view>
    </view>

    <!-- History Section -->
    <view class="section">
      <view class="section-title">
        <text class="section-title-text">历史订单</text>
      </view>
      <view class="empty-state">
        <text class="empty-text">暂无历史订单</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
// 订单页 - 将在后续用户故事中实现完整功能
</script>

<style scoped>
.page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.header {
  padding: 30rpx;
  background-color: #fff;
  margin-bottom: 20rpx;
}

.title {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  display: block;
}

.section {
  margin-bottom: 20rpx;
}

.section-title {
  padding: 20rpx 30rpx 10rpx;
}

.section-title-text {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.order-card {
  margin: 0 30rpx;
  padding: 30rpx;
  background-color: #fff;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.order-status-bar {
  display: flex;
  align-items: center;
  margin-bottom: 30rpx;
  padding: 0 20rpx;
}

.status-dot {
  width: 24rpx;
  height: 24rpx;
  border-radius: 50%;
  background-color: #ff6b81;
  flex-shrink: 0;
}

.status-dot.inactive {
  background-color: #e0e0e0;
}

.status-line {
  flex: 1;
  height: 4rpx;
  background-color: #e0e0e0;
  margin: 0 4rpx;
}

.order-content {
  padding: 10rpx 0;
}

.order-placeholder-skeleton {
  height: 28rpx;
  background-color: #f0f0f0;
  border-radius: 8rpx;
  margin-bottom: 16rpx;
}

.order-placeholder-skeleton.short {
  width: 60%;
  height: 22rpx;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #ccc;
}
</style>
