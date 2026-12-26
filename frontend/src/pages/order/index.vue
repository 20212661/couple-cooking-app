<template>
  <view class="page">
    <!-- Current Order -->
    <view class="section-title">
      <text class="section-title-text">当前订单</text>
    </view>
    <view
      v-if="currentOrder"
      @tap="goDetail(currentOrder.orderId)"
    >
      <OrderStatusBar :status="currentOrder.status" />
      <!-- 点击由外层统一处理 -->
      <OrderCard
        :order="currentOrder"
        :current-user-id="currentUserId"
      />
    </view>
    <view
      v-else
      class="empty-box"
    >
      <text class="empty-text">{{ emptyCurrentText }}</text>
      <view
        v-if="loaded"
        class="create-btn"
        @tap="goCreate"
      >
        <text class="create-btn-text">去下单</text>
      </view>
    </view>

    <!-- History -->
    <view class="section-title">
      <text class="section-title-text">历史订单</text>
    </view>
    <OrderCard
      v-for="order in historyOrders"
      :key="order.orderId"
      :order="order"
      :current-user-id="currentUserId"
      @select="goDetail"
    />
    <view
      v-if="historyOrders.length === 0"
      class="empty-box"
    >
      <text class="empty-text">{{ loaded ? '暂无历史订单' : '加载中...' }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onPullDownRefresh, onShow } from '@dcloudio/uni-app'
import { getCurrentOrder, getOrderHistory } from '../../api/order'
import type { OrderDetail, OrderHistoryItem } from '../../api/order'
import OrderCard from '../../components/OrderCard.vue'
import OrderStatusBar from '../../components/OrderStatusBar.vue'
import { useUserStore } from '../../stores/user'
import { usePolling } from '../../utils/polling'

const userStore = useUserStore()

const currentOrder = ref<OrderDetail | null>(null)
const historyOrders = ref<OrderHistoryItem[]>([])
const loaded = ref(false)

const currentUserId = computed(() => userStore.profile?.userId ?? 0)
const emptyCurrentText = computed(() => (loaded.value ? '现在没有进行中的订单' : '加载中...'))

async function loadOrders() {
  try {
    const [current, history] = await Promise.all([
      getCurrentOrder(),
      getOrderHistory(),
      userStore.ensureLoaded(),
    ])
    if (!current.success || !history.success) {
      uni.showToast({ title: current.message || history.message || '加载失败', icon: 'none' })
      return
    }
    currentOrder.value = current.data ?? null
    historyOrders.value = history.data ?? []
    loaded.value = true
  } catch {
    uni.showToast({ title: '加载失败，请下拉重试', icon: 'none' })
  }
}

function goDetail(orderId: number) {
  uni.navigateTo({ url: `/pages/order/detail?id=${orderId}` })
}

function goCreate() {
  uni.navigateTo({ url: '/pages/order/create' })
}

// 每次切回来都刷新，这样能看到另一半的操作
onShow(loadOrders)

usePolling(async () => {
  const res = await getCurrentOrder()
  if (!res.success) return
  const latest = res.data ?? null
  if (latest?.orderId === currentOrder.value?.orderId) {
    currentOrder.value = latest
  } else {
    // 新下了一单，或当前订单已结束，历史订单也要一起更新
    await loadOrders()
  }
})

onPullDownRefresh(async () => {
  await loadOrders()
  uni.stopPullDownRefresh()
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 20rpx;
}

.section-title {
  padding: 30rpx 30rpx 16rpx;
}

.section-title-text {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.empty-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 0;
  background-color: #fff;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.create-btn {
  margin-top: 30rpx;
  padding: 16rpx 60rpx;
  border-radius: 40rpx;
  background-color: #ff6b81;
}

.create-btn-text {
  font-size: 28rpx;
  color: #fff;
}
</style>
