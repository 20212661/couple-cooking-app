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
      <OrderStatusBar
        v-if="order.status !== 'cancelled'"
        :status="order.status"
      />

      <!-- Role Status Card -->
      <RoleStatusCard
        :role-mode="order.roleMode"
        :diner-user-id="order.dinerUserId"
        :cook-user-id="order.cookUserId"
        :current-user-nickname="userStore.profile?.nickname ?? '我'"
        :current-user-id="userStore.profile?.userId ?? 0"
        :current-user-avatar="userStore.profile?.avatarUrl ?? ''"
        :partner-nickname="userStore.partner?.nickname ?? 'TA'"
        :partner-user-id="userStore.partner?.userId ?? 0"
        :partner-avatar="userStore.partner?.avatarUrl ?? ''"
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
          对方想将模式切换为「{{ partnerRequestTitle(pendingRequest?.requestedRoleMode ?? '') }}」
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
          已请求切换为「{{ roleModeTitle(pendingRequest?.requestedRoleMode ?? '') }}」，等待对方确认中...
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
            <image
              v-if="item.dish.imageUrl"
              class="dish-item-icon"
              :src="resolveImageUrl(item.dish.imageUrl)"
              mode="aspectFill"
            />
            <view
              v-else
              class="dish-item-icon"
            >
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

      <view
        v-if="canCancel"
        class="cancel-link"
        @tap="handleCancel"
      >
        <text class="cancel-link-text">取消订单</text>
      </view>

      <!-- Action Buttons -->
      <view
        v-if="showActionBar"
        class="action-bar"
      >
        <view
          v-if="canSwitchRole"
          class="action-btn secondary"
          @tap="openSwitchModal"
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
          :class="{ disabled: selectedMode === myRoleMode }"
          @tap="handleRequestSwitch"
        >
          <text class="modal-action-text">{{ acting ? '请求中...' : '发起切换' }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad, onPullDownRefresh, onShow } from '@dcloudio/uni-app'
import {
  cancelOrder,
  completeOrder,
  confirmOrder,
  confirmRoleSwitch,
  getOrderById,
  rejectRoleSwitch,
  requestRoleSwitch,
  startCooking,
  submitOrder,
} from '../../api/order'
import type { OrderDetail } from '../../api/order'
import { resolveImageUrl } from '../../api/request'
import { useUserStore } from '../../stores/user'
import { usePolling } from '../../utils/polling'
import { partnerRequestTitle, roleModeForUser, roleModeTitle } from '../../utils/role'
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
/** 有操作正在提交，防止重复点击 */
const acting = ref(false)

onLoad((options) => {
  orderId.value = Number(options?.id) || 0
})

// 从买菜 / 做饭页返回，或切回小程序时刷新，以便看到另一半的操作
onShow(loadOrder)

onPullDownRefresh(async () => {
  await loadOrder()
  uni.stopPullDownRefresh()
})

// 停留在本页时自动更新；已结束的订单不会再变
usePolling(async () => {
  if (!order.value || acting.value || ['completed', 'cancelled'].includes(order.value.status)) return
  await fetchOrder()
})

/** 每次请求或更新订单时递增，只采用最新一次的结果，避免较慢的旧响应盖掉新状态 */
let latestUpdate = 0

function setOrder(data: OrderDetail) {
  latestUpdate += 1
  order.value = data
}

/** 获取最新订单，返回服务端给出的错误信息，成功时返回空字符串 */
async function fetchOrder(): Promise<string> {
  latestUpdate += 1
  const current = latestUpdate
  const [res] = await Promise.all([getOrderById(orderId.value), userStore.refreshPartner()])
  if (!res.success || !res.data) return res.message || '加载订单失败'
  if (current === latestUpdate) setOrder(res.data)
  return ''
}

async function loadOrder() {
  if (!orderId.value) {
    error.value = '订单ID无效'
    loading.value = false
    return
  }
  // 已有内容时静默刷新，不闪回加载状态
  loading.value = !order.value
  error.value = ''
  try {
    error.value = await fetchOrder()
  } catch {
    if (order.value) {
      uni.showToast({ title: '刷新失败', icon: 'none' })
    } else {
      error.value = '网络错误，请稍后重试'
    }
  } finally {
    loading.value = false
  }
}

const currentUserId = computed(() => userStore.profile?.userId ?? 0)
const myRoleMode = computed(() => (order.value ? roleModeForUser(order.value, currentUserId.value) : ''))

/** 做饭的人；「一起做」时 cookUserId 为 null，双方都可以操作 */
const canCook = computed(() =>
  !!order.value && (order.value.cookUserId === null || order.value.cookUserId === currentUserId.value)
)

// Role switch request state
const pendingRequest = computed(() => order.value?.pendingRoleSwitchRequest ?? null)
const showIncomingSwitchRequest = computed(() => pendingRequest.value?.toUserId === currentUserId.value)
const showOutgoingSwitchRequest = computed(() => pendingRequest.value?.fromUserId === currentUserId.value)

// Status-based visibility
const status = computed(() => order.value?.status ?? '')

const canSwitchRole = computed(() =>
  !!userStore.partner &&
  !pendingRequest.value &&
  ['draft', 'pending_confirm', 'waiting_shopping'].includes(status.value)
)
const canSubmit = computed(() => status.value === 'draft')
const canConfirm = computed(() => status.value === 'pending_confirm' && canCook.value)
const canStartCooking = computed(() => status.value === 'waiting_shopping' && canCook.value)
const canComplete = computed(() => status.value === 'cooking')
const canCancel = computed(() =>
  ['draft', 'pending_confirm', 'waiting_shopping', 'cooking'].includes(status.value)
)
const showActionBar = computed(() =>
  canSwitchRole.value || canSubmit.value || canConfirm.value || canStartCooking.value || canComplete.value
)

const showShoppingLink = computed(() => ['waiting_shopping', 'cooking'].includes(status.value))
const showCookingLink = computed(() => status.value === 'cooking')
const showActionLinks = computed(() => showShoppingLink.value || showCookingLink.value)

const statusDescription = computed(() => {
  const map: Record<string, string> = {
    'draft': '正在选菜中，选好后提交给对方确认吧',
    'pending_confirm': canCook.value ? '等你确认接单' : '已提交，等待对方确认接单',
    'waiting_shopping': '已确认！快去买菜吧',
    'cooking': '开始做饭啦，跟着步骤来',
    'completed': '这餐完成啦，好吃！',
    'cancelled': '订单已取消',
  }
  return map[status.value] ?? ''
})

/** 执行一个订单操作：防重复点击，成功后提示，失败时显示服务端给出的原因 */
async function runAction<T>(
  action: () => Promise<{ success: boolean; data?: T; message?: string }>,
  successText: string,
  onSuccess: (data: T) => void | Promise<void>,
) {
  if (acting.value) return
  acting.value = true
  try {
    const res = await action()
    if (res.success && res.data) {
      await onSuccess(res.data)
      uni.showToast({ title: successText, icon: 'success' })
    } else {
      uni.showToast({ title: res.message || '操作失败', icon: 'none' })
      // 失败多半是因为对方刚刚改变了订单状态，刷新到最新
      await loadOrder()
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  } finally {
    acting.value = false
  }
}

const handleSubmit = () => runAction(() => submitOrder(orderId.value), '已提交', setOrder)
const handleConfirm = () => runAction(() => confirmOrder(orderId.value), '已确认', setOrder)
const handleStartCooking = () => runAction(() => startCooking(orderId.value), '开始做饭', setOrder)
const handleComplete = () => runAction(() => completeOrder(orderId.value), '完成啦！', setOrder)
const handleConfirmSwitch = () =>
  runAction(() => confirmRoleSwitch(orderId.value), '已同意切换', (data) => setOrder(data.order))
const handleRejectSwitch = () =>
  runAction(() => rejectRoleSwitch(orderId.value), '已拒绝', (data) => setOrder(data.order))

function handleCancel() {
  uni.showModal({
    title: '取消订单',
    content: '取消后无法恢复，确定要取消这一餐吗？',
    confirmText: '取消订单',
    cancelText: '再想想',
    success(res) {
      if (res.confirm) runAction(() => cancelOrder(orderId.value), '已取消', setOrder)
    },
  })
}

function openSwitchModal() {
  selectedMode.value = myRoleMode.value
  showSwitchModal.value = true
}

function handleRequestSwitch() {
  if (selectedMode.value === myRoleMode.value) return
  runAction(
    () => requestRoleSwitch(orderId.value, { requested_role_mode: selectedMode.value }),
    '已发送请求',
    async () => {
      showSwitchModal.value = false
      await loadOrder()
    },
  )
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
  flex-shrink: 0;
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
.cancel-link {
  display: flex;
  justify-content: center;
  padding: 30rpx 0;
}

.cancel-link-text {
  font-size: 26rpx;
  color: #999;
}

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
