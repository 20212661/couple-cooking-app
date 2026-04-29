<template>
  <view class="order-detail">
    <!-- Loading -->
    <view
      v-if="loading"
      class="loading-wrap"
    >
      <text class="loading-text">加载中...</text>
    </view>

    <!-- Error -->
    <view
      v-else-if="error"
      class="error-wrap"
    >
      <text class="error-text">{{ error }}</text>
      <view
        class="retry-btn"
        @tap="loadOrder"
      >
        <text class="retry-btn-text">重试</text>
      </view>
    </view>

    <!-- Content -->
    <view
      v-else-if="order"
      class="order-content"
    >
      <!-- Status Bar -->
      <OrderStatusBar :status="order.status" />

      <!-- Role Status Card -->
      <RoleStatusCard
        :role-mode="order.roleMode"
        :diner-user-id="order.dinerUserId"
        :cook-user-id="order.cookUserId"
        :current-user-nickname="userStore.profile?.nickname ?? '我'"
        :current-user-id="userStore.profile?.userId ?? 0"
        :partner-nickname="userStore.partner?.nickname ?? 'TA'"
        :partner-user-id="userStore.partner?.userId ?? 0"
      />

      <!-- Status Description -->
      <view class="status-desc-card">
        <text class="status-desc-text">{{ statusDescription }}</text>
      </view>

      <!-- Dishes List -->
      <view class="section-card">
        <text class="section-title">菜品清单</text>
        <view
          v-for="item in order.items"
          :key="item.itemId"
          class="dish-item"
        >
          <view class="dish-item-left">
            <view class="dish-item-icon">
              <text class="icon-text">{{ item.dish.name.slice(0, 1) }}</text>
            </view>
            <view class="dish-item-info">
              <text class="dish-item-name">{{ item.dish.name }}</text>
              <text
                v-if="item.notes"
                class="dish-item-notes"
              >
                备注: {{ item.notes }}
              </text>
            </view>
          </view>
          <text class="dish-item-qty">x{{ item.quantity }}</text>
        </view>
      </view>

      <!-- Quick Links -->
      <view
        v-if="showActionLinks"
        class="action-links"
      >
        <view
          v-if="showShoppingLink"
          class="action-link-card"
          @tap="goToShopping"
        >
          <text class="action-link-icon">🛒</text>
          <text class="action-link-text">买菜清单</text>
          <text class="action-link-arrow">›</text>
        </view>
        <view
          v-if="showCookingLink"
          class="action-link-card"
          @tap="goToCooking"
        >
          <text class="action-link-icon">👨‍🍳</text>
          <text class="action-link-text">做饭步骤</text>
          <text class="action-link-arrow">›</text>
        </view>
      </view>

      <!-- Action Buttons -->
      <view class="action-bar">
        <view
          v-if="canSubmit"
          class="action-btn primary"
          @tap="handleSubmit"
        >
          <text class="action-btn-text">提交订单</text>
        </view>
        <view
          v-if="canConfirm"
          class="action-btn primary"
          @tap="handleConfirm"
        >
          <text class="action-btn-text">确认接单</text>
        </view>
        <view
          v-if="canStartCooking"
          class="action-btn primary"
          @tap="handleStartCooking"
        >
          <text class="action-btn-text">开始做饭</text>
        </view>
        <view
          v-if="canComplete"
          class="action-btn primary"
          @tap="handleComplete"
        >
          <text class="action-btn-text">完成订单</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getOrderById, submitOrder, confirmOrder, startCooking, completeOrder } from '../../api/order'
import type { OrderDetail } from '../../api/order'
import { useUserStore } from '../../stores/user'
import OrderStatusBar from '../../components/OrderStatusBar.vue'
import RoleStatusCard from '../../components/RoleStatusCard.vue'

const userStore = useUserStore()

const orderId = ref<number>(0)
const order = ref<OrderDetail | null>(null)
const loading = ref(true)
const error = ref('')

onLoad((options) => {
  if (options?.id) {
    orderId.value = Number(options.id)
  }
})

onMounted(() => {
  if (orderId.value) {
    loadOrder()
  } else {
    error.value = '订单ID无效'
    loading.value = false
  }
})

async function loadOrder() {
  loading.value = true
  error.value = ''
  try {
    const res = await getOrderById(orderId.value)
    if (res.success && res.data) {
      order.value = res.data
    } else {
      error.value = res.message || '加载订单失败'
    }
  } catch {
    error.value = '网络错误，请稍后重试'
  } finally {
    loading.value = false
  }
}

const currentUserId = computed(() => userStore.profile?.userId ?? 0)

const isCook = computed(() => order.value?.cookUserId === currentUserId.value)
const isTogether = computed(() => order.value?.dinerUserId === null && order.value?.cookUserId === null)

// Status-based visibility
const canSubmit = computed(() => order.value?.status === 'draft')
const canConfirm = computed(() => {
  if (!order.value || order.value.status !== 'pending_confirm') return false
  return isCook.value || isTogether.value
})
const canStartCooking = computed(() => {
  if (!order.value || order.value.status !== 'waiting_shopping') return false
  return isCook.value || isTogether.value
})
const canComplete = computed(() => order.value?.status === 'cooking')

const showShoppingLink = computed(() => {
  const s = order.value?.status
  return s === 'waiting_shopping' || s === 'cooking'
})

const showCookingLink = computed(() => {
  return order.value?.status === 'cooking'
})

const showActionLinks = computed(() => showShoppingLink.value || showCookingLink.value)

const statusDescription = computed(() => {
  const map: Record<string, string> = {
    'draft': '正在选菜中，选好后提交给对方确认吧',
    'pending_confirm': '已提交，等待对方确认接单',
    'waiting_shopping': '已确认！快去买菜吧',
    'cooking': '开始做饭啦，跟着步骤来',
    'completed': '这餐完成啦，好吃！',
    'cancelled': '订单已取消',
  }
  return map[order.value?.status ?? ''] ?? ''
})

async function handleSubmit() {
  if (!order.value) return
  try {
    const res = await submitOrder(order.value.orderId)
    if (res.success && res.data) {
      order.value = res.data
      uni.showToast({ title: '已提交', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || '操作失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}

async function handleConfirm() {
  if (!order.value) return
  try {
    const res = await confirmOrder(order.value.orderId)
    if (res.success && res.data) {
      order.value = res.data
      uni.showToast({ title: '已确认', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || '操作失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}

async function handleStartCooking() {
  if (!order.value) return
  try {
    const res = await startCooking(order.value.orderId)
    if (res.success && res.data) {
      order.value = res.data
      uni.showToast({ title: '开始做饭', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || '操作失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}

async function handleComplete() {
  if (!order.value) return
  try {
    const res = await completeOrder(order.value.orderId)
    if (res.success && res.data) {
      order.value = res.data
      uni.showToast({ title: '完成啦！', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || '操作失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}

function goToShopping() {
  uni.navigateTo({ url: `/pages/order/shopping?id=${orderId.value}` })
}

function goToCooking() {
  uni.navigateTo({ url: `/pages/order/cooking?id=${orderId.value}` })
}
</script>

<style scoped>
.order-detail {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20rpx;
  padding-bottom: 200rpx;
}

.loading-wrap,
.error-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 20rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #999;
}

.error-text {
  font-size: 28rpx;
  color: #ff6b81;
}

.retry-btn {
  padding: 16rpx 48rpx;
  background-color: #ff6b81;
  border-radius: 12rpx;
}

.retry-btn-text {
  color: #fff;
  font-size: 28rpx;
}

.order-content {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

/* Status Description */
.status-desc-card {
  padding: 20rpx 30rpx;
  background-color: #fff5f7;
  border-radius: 16rpx;
}

.status-desc-text {
  font-size: 26rpx;
  color: #ff6b81;
}

/* Section Card */
.section-card {
  background-color: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
  display: block;
}

/* Dish Item */
.dish-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.dish-item:last-child {
  border-bottom: none;
}

.dish-item-left {
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex: 1;
}

.dish-item-icon {
  width: 64rpx;
  height: 64rpx;
  border-radius: 12rpx;
  background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-text {
  font-size: 28rpx;
  font-weight: bold;
  color: #fff;
}

.dish-item-info {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.dish-item-name {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
}

.dish-item-notes {
  font-size: 22rpx;
  color: #999;
}

.dish-item-qty {
  font-size: 28rpx;
  color: #ff6b81;
  font-weight: bold;
}

/* Action Links */
.action-links {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.action-link-card {
  display: flex;
  align-items: center;
  padding: 24rpx 30rpx;
  background-color: #fff;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.action-link-icon {
  font-size: 36rpx;
  margin-right: 16rpx;
}

.action-link-text {
  font-size: 28rpx;
  color: #333;
  flex: 1;
}

.action-link-arrow {
  font-size: 36rpx;
  color: #ccc;
}

/* Action Bar */
.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background-color: #fff;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.05);
  display: flex;
  gap: 16rpx;
}

.action-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn.primary {
  background: linear-gradient(135deg, #ff6b81, #ff8e9e);
}

.action-btn-text {
  font-size: 30rpx;
  font-weight: bold;
  color: #fff;
}
</style>
