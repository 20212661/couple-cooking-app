<template>
  <view class="container">
    <view class="header">
      <text class="title">我的订单</text>
      <text class="subtitle">查看当前和历史订单</text>
    </view>
    <view class="content">
      <text class="placeholder">暂无订单</text>
    </view>
  </view>
</template>

<script setup lang="ts">
// 订单页 - 将在后续用户故事中实现完整功能
</script>

<style scoped>
.container {
  padding: 30rpx;
}

.header {
  margin-bottom: 40rpx;
}

.title {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 10rpx;
}

.subtitle {
  font-size: 26rpx;
  color: #999;
  display: block;
}

.content {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400rpx;
}

.placeholder {
  font-size: 28rpx;
  color: #ccc;
}
</style>
