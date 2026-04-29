<template>
  <view class="page">
    <!-- User Info Card -->
    <view class="user-card">
      <view class="avatar">
        <text class="avatar-text">{{ avatarLetter }}</text>
      </view>
      <view class="user-info">
        <text class="nickname">{{ displayName }}</text>
        <text class="couple-status">{{ coupleStatus }}</text>
      </view>
    </view>

    <!-- Couple Space Info -->
    <view class="menu-section">
      <view
        class="menu-item"
        @tap="goCouplePage"
      >
        <text class="menu-icon">💑</text>
        <text class="menu-label">情侣空间</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- Feature Menu -->
    <view class="menu-section">
      <view
        class="menu-item"
        @tap="goRandomDish"
      >
        <text class="menu-icon">🎲</text>
        <text class="menu-label">随机推荐</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-divider" />
      <view
        class="menu-item"
        @tap="goOrderHistory"
      >
        <text class="menu-icon">📋</text>
        <text class="menu-label">历史订单</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- Logout -->
    <view class="menu-section">
      <view
        class="menu-item logout"
        @tap="handleLogout"
      >
        <text class="menu-label">退出登录</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '../../stores/user'

const userStore = useUserStore()

const avatarLetter = computed(() => {
  const name = userStore.profile?.nickname || '用'
  return name.charAt(0)
})

const displayName = computed(() => {
  return userStore.profile?.nickname || '未登录'
})

const coupleStatus = computed(() => {
  if (userStore.isBound()) {
    return userStore.partner?.nickname
      ? `与 ${userStore.partner.nickname} 绑定中`
      : '已绑定情侣空间'
  }
  return '未绑定情侣空间'
})

function goCouplePage() {
  uni.navigateTo({ url: '/pages/couple/index' })
}

function goRandomDish() {
  // Will be implemented in US-024
  uni.showToast({ title: '即将上线', icon: 'none' })
}

function goOrderHistory() {
  // Will be implemented in US-024
  uni.switchTab({ url: '/pages/order/index' })
}

function handleLogout() {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success(res) {
      if (res.confirm) {
        userStore.clear()
        uni.reLaunch({ url: '/pages/login/index' })
      }
    },
  })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.user-card {
  display: flex;
  align-items: center;
  padding: 40rpx 30rpx;
  background-color: #fff;
  margin-bottom: 20rpx;
}

.avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background-color: #ff6b81;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;
  flex-shrink: 0;
}

.avatar-text {
  font-size: 40rpx;
  color: #fff;
  font-weight: bold;
}

.user-info {
  flex: 1;
}

.nickname {
  font-size: 34rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 8rpx;
}

.couple-status {
  font-size: 24rpx;
  color: #999;
  display: block;
}

.menu-section {
  background-color: #fff;
  margin-bottom: 20rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
}

.menu-item.logout {
  justify-content: center;
}

.menu-item.logout .menu-label {
  color: #ff6b81;
}

.menu-icon {
  font-size: 36rpx;
  margin-right: 20rpx;
}

.menu-label {
  flex: 1;
  font-size: 30rpx;
  color: #333;
}

.menu-arrow {
  font-size: 32rpx;
  color: #ccc;
}

.menu-divider {
  height: 2rpx;
  background-color: #f5f5f5;
  margin: 0 30rpx;
}
</style>
