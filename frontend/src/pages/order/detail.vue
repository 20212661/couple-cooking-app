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

      <!-- Pending Role Switch Request - I am the target (partner being asked) -->
      <view
        v-if="showIncomingSwitchRequest"
        class="switch-request-card"
      >
        <view class="switch-request-header">
          <text class="switch-request-icon">🔄</text>
          <text class="switch-request-title">角色切换请求</text>
        </view>
        <text class="switch-request-desc">
          对方想将模式切换为「{{ modeLabel(incomingSwitchRequest?.requestedRoleMode ?? '') }}」
        </text>
        <view class="switch-request-actions">
          <view
            class="switch-btn reject"
            @tap="handleRejectSwitch"
          >
            <text class="switch-btn-text">拒绝</text>
          </view>
          <view
            class="switch-btn confirm"
            @tap="handleConfirmSwitch"
          >
            <text class="switch-btn-text">同意</text>
          </view>
        </view>
      </view>

      <!-- Pending Role Switch Request - I am the requester -->
      <view
        v-if="showOutgoingSwitchRequest"
        class="switch-request-card outgoing"
      >
        <view class="switch-request-header">
          <text class="switch-request-icon">⏳</text>
          <text class="switch-request-title">等待确认</text>
        </view>
        <text class="switch-request-desc">
          已请求切换为「{{ modeLabel(outgoingSwitchRequest?.requestedRoleMode ?? '') }}」，等待对方确认中...
        </text>
      </view>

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
          v-if="canSwitchRole && !hasPendingSwitch"
          class="action-btn secondary"
          @tap="showSwitchModal = true"
        >
          <text class="action-btn-text dark">切换角色</text>
        </view>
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

    <!-- Role Switch Modal -->
    <view
      v-if="showSwitchModal"
      class="modal-overlay"
      @tap="showSwitchModal = false"
    >
      <view
        class="modal-content"
        @tap.stop
      >
        <view class="modal-header">
          <text class="modal-title">切换本餐角色</text>
          <view
            class="modal-close"
            @tap="showSwitchModal = false"
          >
            <text class="modal-close-text">✕</text>
          </view>
        </view>
        <RoleModeSelector v-model="selectedMode" />
        <view
          class="modal-action-btn"
          :class="{ disabled: selectedMode === order?.roleMode }"
          @tap="handleRequestSwitch"
        >
          <text class="modal-action-text">{{ switchRequesting ? '请求中...' : '发起切换' }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getOrderById, submitOrder, confirmOrder, startCooking, completeOrder, requestRoleSwitch, confirmRoleSwitch, rejectRoleSwitch } from '../../api/order'
import type { OrderDetail, PendingRoleSwitchRequest } from '../../api/order'
import { useUserStore } from '../../stores/user'
import OrderStatusBar from '../../components/OrderStatusBar.vue'
import RoleStatusCard from '../../components/RoleStatusCard.vue'
import RoleModeSelector from '../../components/RoleModeSelector.vue'

const userStore = useUserStore()

const orderId = ref<number>(0)
const order = ref<OrderDetail | null>(null)
const loading = ref(true)
const error = ref('')
const showSwitchModal = ref(false)
const selectedMode = ref('')
const switchRequesting = ref(false)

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
      selectedMode.value = res.data.roleMode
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
const partnerUserId = computed(() => userStore.partner?.userId ?? 0)

const isCook = computed(() => order.value?.cookUserId === currentUserId.value)
const isTogether = computed(() => order.value?.dinerUserId === null && order.value?.cookUserId === null)

// Role switch request state
const pendingRequest = computed(() => order.value?.pendingRoleSwitchRequest ?? null)

const hasPendingSwitch = computed(() => pendingRequest.value !== null)

const showIncomingSwitchRequest = computed(() => {
  if (!pendingRequest.value) return false
  return pendingRequest.value.toUserId === currentUserId.value
})

const showOutgoingSwitchRequest = computed(() => {
  if (!pendingRequest.value) return false
  return pendingRequest.value.fromUserId === currentUserId.value
})

const incomingSwitchRequest = computed(() => {
  if (!showIncomingSwitchRequest.value) return null
  return pendingRequest.value as PendingRoleSwitchRequest
})

const outgoingSwitchRequest = computed(() => {
  if (!showOutgoingSwitchRequest.value) return null
  return pendingRequest.value as PendingRoleSwitchRequest
})

// Status-based visibility
const canSwitchRole = computed(() => {
  const s = order.value?.status
  return s === 'draft' || s === 'pending_confirm' || s === 'waiting_shopping'
})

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

function modeLabel(mode: string): string {
  const map: Record<string, string> = {
    'self_order_partner_cook': '我点TA做',
    'partner_order_self_cook': 'TA点我做',
    'together': '一起做',
    'self_order_self_cook': '自己做自己吃',
  }
  return map[mode] ?? mode
}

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

async function handleRequestSwitch() {
  if (!order.value || selectedMode.value === order.value.roleMode) return
  switchRequesting.value = true
  try {
    const res = await requestRoleSwitch(order.value.orderId, {
      requested_role_mode: selectedMode.value,
      to_user_id: partnerUserId.value,
    })
    if (res.success) {
      showSwitchModal.value = false
      uni.showToast({ title: '已发送切换请求', icon: 'success' })
      // Reload order to get the pending request
      await loadOrder()
    } else {
      uni.showToast({ title: res.message || '请求失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  } finally {
    switchRequesting.value = false
  }
}

async function handleConfirmSwitch() {
  if (!pendingRequest.value || !order.value) return
  try {
    const res = await confirmRoleSwitch(order.value.orderId, pendingRequest.value.requestId)
    if (res.success && res.data) {
      order.value = res.data.order
      uni.showToast({ title: '已同意切换', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || '操作失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}

async function handleRejectSwitch() {
  if (!pendingRequest.value || !order.value) return
  try {
    const res = await rejectRoleSwitch(order.value.orderId, pendingRequest.value.requestId)
    if (res.success && res.data) {
      order.value = res.data.order
      uni.showToast({ title: '已拒绝', icon: 'none' })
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

/* Switch Request Card */
.switch-request-card {
  padding: 24rpx 30rpx;
  background-color: #fff;
  border-radius: 20rpx;
  border-left: 8rpx solid #ff6b81;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.switch-request-card.outgoing {
  border-left-color: #ffa726;
}

.switch-request-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.switch-request-icon {
  font-size: 32rpx;
}

.switch-request-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}

.switch-request-desc {
  font-size: 24rpx;
  color: #666;
  margin-bottom: 20rpx;
}

.switch-request-actions {
  display: flex;
  gap: 16rpx;
}

.switch-btn {
  flex: 1;
  height: 72rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.switch-btn.reject {
  background-color: #f5f5f5;
}

.switch-btn.confirm {
  background: linear-gradient(135deg, #ff6b81, #ff8e9e);
}

.switch-btn-text {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.switch-btn.confirm .switch-btn-text {
  color: #fff;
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

.action-btn.secondary {
  background-color: #f5f5f5;
}

.action-btn-text {
  font-size: 30rpx;
  font-weight: bold;
  color: #fff;
}

.action-btn-text.dark {
  color: #666;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 1000;
}

.modal-content {
  width: 100%;
  background-color: #f5f5f5;
  border-radius: 30rpx 30rpx 0 0;
  padding: 40rpx 30rpx;
  padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30rpx;
}

.modal-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #333;
}

.modal-close {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-close-text {
  font-size: 32rpx;
  color: #999;
}

.modal-action-btn {
  margin-top: 30rpx;
  height: 88rpx;
  border-radius: 16rpx;
  background: linear-gradient(135deg, #ff6b81, #ff8e9e);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-action-btn.disabled {
  opacity: 0.4;
}

.modal-action-text {
  font-size: 30rpx;
  font-weight: bold;
  color: #fff;
}
</style>
