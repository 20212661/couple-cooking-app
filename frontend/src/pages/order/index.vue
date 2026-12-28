<template>
  <view class="ui-page">
    <view class="current">
      <MealCard
        v-if="currentOrder"
        :order="currentOrder"
        :current-user-id="currentUserId"
        @select="goDetail"
      />
      <view
        v-else
        class="ui-card empty"
      >
        <image
          class="empty-icon"
          src="/static/icon/empty.png"
          mode="aspectFit"
        />
        <text class="ui-hint">{{ emptyCurrentText }}</text>
        <view
          v-if="loaded"
          class="ui-btn primary create-btn"
          @tap="goCreate"
        >
          <text>去点菜</text>
        </view>
      </view>
    </view>

    <view class="ui-section">
      <text class="ui-h2">历史订单</text>
      <text
        v-if="historyOrders.length === 0"
        class="ui-hint"
      >
        {{ loaded ? '暂无历史订单' : '加载中...' }}
      </text>
      <view
        v-for="order in historyOrders"
        :key="order.orderId"
        class="history-row"
      >
        <OrderCard
          :order="order"
          :current-user-id="currentUserId"
          @select="goDetail"
        />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onPullDownRefresh, onShow } from '@dcloudio/uni-app'
import { getCurrentOrder, getOrderHistory } from '../../api/order'
import type { OrderDetail, OrderHistoryItem } from '../../api/order'
import MealCard from '../../components/MealCard.vue'
import OrderCard from '../../components/OrderCard.vue'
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
  uni.switchTab({ url: '/pages/index/index' })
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
.current {
  margin-bottom: 36rpx;
}

.empty-icon {
  width: 112rpx;
  height: 112rpx;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20rpx;
  padding: 40rpx 32rpx;
}

.create-btn {
  width: 280rpx;
}

.history-row {
  margin-bottom: 20rpx;
}
</style>
