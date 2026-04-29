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
        <text class="menu-icon">&#x1F469;&#x200D;&#x1F469;&#x200D;&#x1F467;</text>
        <text class="menu-label">情侣空间</text>
        <text class="menu-arrow">></text>
      </view>
    </view>

    <!-- Feature Menu -->
    <view class="menu-section">
      <view
        class="menu-item"
        @tap="goRandomDish"
      >
        <text class="menu-icon">&#x1F3B2;</text>
        <text class="menu-label">随机推荐</text>
        <text class="menu-arrow">></text>
      </view>
    </view>

    <!-- Order History -->
    <view class="section-title">
      <text class="section-title-text">历史订单</text>
    </view>
    <view
      v-if="loading"
      class="loading-box"
    >
      <text class="loading-text">加载中...</text>
    </view>
    <view
      v-else-if="historyOrders.length === 0"
      class="empty-box"
    >
      <text class="empty-text">暂无历史订单</text>
    </view>
    <view v-else>
      <view
        v-for="order in historyOrders"
        :key="order.orderId"
        class="history-card"
        @tap="goOrderDetail(order.orderId)"
      >
        <view class="history-header">
          <text class="history-date">{{ formatDate(order.completedAt || order.createdAt) }}</text>
          <text class="history-role">{{ roleLabel(order.roleMode) }}</text>
        </view>
        <view class="history-dishes">
          <text
            v-for="item in order.items"
            :key="item.itemId"
            class="history-dish-tag"
          >
            {{ item.dish.name }} x{{ item.quantity }}
          </text>
        </view>
        <text class="history-arrow">></text>
      </view>
    </view>

    <!-- Logout -->
    <view class="menu-section logout-section">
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
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../stores/user'
import { getOrderHistory, type OrderHistoryItem } from '../../api/order'
import { getRandomDishes } from '../../api/dish'

const userStore = useUserStore()

const historyOrders = ref<OrderHistoryItem[]>([])
const loading = ref(false)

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

onShow(async () => {
  if (!userStore.isBound()) return
  loading.value = true
  try {
    const res = await getOrderHistory()
    if (res.success && res.data) {
      historyOrders.value = res.data
    }
  } catch {
    // silently fail
  } finally {
    loading.value = false
  }
})

function formatDate(dateStr: string): string {
  const d = new Date(dateStr.endsWith('Z') ? dateStr : dateStr + 'Z')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  return `${month}-${day} ${hour}:${minute}`
}

function roleLabel(mode: string): string {
  const map: Record<string, string> = {
    self_order_partner_cook: '我点TA做',
    partner_order_self_cook: 'TA点我做',
    together: '一起做',
    self_order_self_cook: '自己做',
  }
  return map[mode] || mode
}

function goCouplePage() {
  uni.navigateTo({ url: '/pages/couple/index' })
}

async function goRandomDish() {
  try {
    const res = await getRandomDishes(1)
    if (res.success && res.data && res.data.length > 0) {
      const dish = res.data[0]
      uni.navigateTo({ url: `/pages/dish/detail?id=${dish.dishId}` })
    } else {
      uni.showToast({ title: '暂无推荐菜品', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '获取推荐失败', icon: 'none' })
  }
}

function goOrderDetail(orderId: number) {
  uni.navigateTo({ url: `/pages/order/detail?id=${orderId}` })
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
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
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

.section-title {
  padding: 20rpx 30rpx 10rpx;
}

.section-title-text {
  font-size: 28rpx;
  color: #999;
  font-weight: bold;
}

.loading-box,
.empty-box {
  background-color: #fff;
  padding: 60rpx 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

.loading-text,
.empty-text {
  font-size: 26rpx;
  color: #ccc;
}

.history-card {
  background-color: #fff;
  margin-bottom: 16rpx;
  padding: 24rpx 30rpx;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  position: relative;
}

.history-header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.history-date {
  font-size: 26rpx;
  color: #666;
}

.history-role {
  font-size: 22rpx;
  color: #ff6b81;
  background-color: #fff0f3;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}

.history-dishes {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.history-dish-tag {
  font-size: 24rpx;
  color: #555;
  background-color: #f5f5f5;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
}

.history-arrow {
  font-size: 32rpx;
  color: #ccc;
  margin-left: 16rpx;
}

.logout-section {
  margin-top: 40rpx;
}
</style>
