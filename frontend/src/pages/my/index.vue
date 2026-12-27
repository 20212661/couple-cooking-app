<template>
  <view class="ui-page">
    <view
      class="user-card"
      @tap="goProfile"
    >
      <UserAvatar
        :url="userStore.profile?.avatarUrl ?? ''"
        :name="displayName"
      />
      <view class="user-info">
        <text class="nickname">{{ displayName }}</text>
        <text class="ui-hint">{{ coupleStatus }}</text>
      </view>
      <text class="arrow">›</text>
    </view>

    <view class="ui-card menu">
      <view
        class="menu-item"
        @tap="goCouplePage"
      >
        <text>情侣空间</text>
        <text class="arrow">›</text>
      </view>
      <view
        class="menu-item"
        @tap="goRandomDish"
      >
        <text>随机推荐一道菜</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <view class="ui-section">
      <text class="ui-h2">历史订单</text>
      <text
        v-if="historyOrders.length === 0"
        class="ui-hint"
      >
        {{ loading ? '加载中...' : '暂无历史订单' }}
      </text>
      <view
        v-for="order in historyOrders"
        :key="order.orderId"
        class="history-row"
      >
        <OrderCard
          :order="order"
          :current-user-id="userStore.profile?.userId ?? 0"
          @select="goOrderDetail"
        />
      </view>
    </view>

    <text
      class="logout"
      @tap="handleLogout"
    >
      退出登录
    </text>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../stores/user'
import { getOrderHistory, type OrderHistoryItem } from '../../api/order'
import { getRandomDishes } from '../../api/dish'
import OrderCard from '../../components/OrderCard.vue'
import UserAvatar from '../../components/UserAvatar.vue'

const userStore = useUserStore()

const historyOrders = ref<OrderHistoryItem[]>([])
const loading = ref(false)

const displayName = computed(() => {
  return userStore.profile?.nickname || '未登录'
})

const coupleStatus = computed(() => {
  if (userStore.partner) return `已与 ${userStore.partner.nickname || '另一半'} 绑定`
  if (userStore.isBound()) return '等待另一半加入'
  return '未绑定情侣空间'
})

onShow(async () => {
  // 只在首次加载时显示占位，之后静默刷新，避免列表闪烁
  loading.value = historyOrders.value.length === 0
  try {
    await userStore.refreshPartner()
    if (!userStore.isBound()) return
    const res = await getOrderHistory()
    if (res.success && res.data) {
      historyOrders.value = res.data
    }
  } catch {
    uni.showToast({ title: '加载历史订单失败', icon: 'none' })
  } finally {
    loading.value = false
  }
})

function goProfile() {
  uni.navigateTo({ url: '/pages/my/profile' })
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
.user-card {
  display: flex;
  align-items: center;
  gap: 28rpx;
  padding: 16rpx 0 40rpx;
}

.user-info {
  flex: 1;
  min-width: 0;
}

.nickname {
  display: block;
  font-family: var(--serif);
  font-size: 40rpx;
  font-weight: 600;
  color: var(--ink);
}

.arrow {
  font-size: 36rpx;
  color: var(--ink-3);
}

.menu {
  padding: 0 32rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 104rpx;
  font-size: 30rpx;
  color: var(--ink);
  border-bottom: 1px solid var(--line);
}

.menu-item:last-child {
  border-bottom: none;
}

.history-row {
  border-bottom: 1px solid var(--line);
}

.history-row:last-child {
  border-bottom: none;
}

.logout {
  display: block;
  padding: 56rpx 0 24rpx;
  font-size: 28rpx;
  text-align: center;
  color: var(--ink-3);
}
</style>
