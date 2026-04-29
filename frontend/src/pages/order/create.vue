<template>
  <view class="page">
    <!-- Step 1: Role Mode Selection -->
    <view
      v-if="step === 1"
      class="step-content"
    >
      <RoleModeSelector v-model="roleMode" />
      <view
        class="next-btn"
        :class="{ disabled: !roleMode }"
        @tap="goToStep2"
      >
        <text class="next-btn-text">下一步：选择菜品</text>
      </view>
    </view>

    <!-- Step 2: Dish Selection -->
    <view
      v-if="step === 2"
      class="step-content"
    >
      <!-- Selected dishes summary bar -->
      <view
        v-if="selectedDishes.length"
        class="selected-bar"
      >
        <text class="selected-count">已选 {{ selectedDishes.length }} 道菜</text>
        <view
          class="review-btn"
          @tap="showReview = true"
        >
          <text class="review-btn-text">查看已选</text>
        </view>
      </view>

      <!-- Category tabs -->
      <scroll-view
        scroll-x
        class="category-tabs"
      >
        <view
          v-for="cat in categories"
          :key="cat"
          class="cat-tab"
          :class="{ active: activeCategory === cat }"
          @tap="switchCategory(cat)"
        >
          <text class="cat-tab-text">{{ cat }}</text>
        </view>
      </scroll-view>

      <!-- Dish list -->
      <view
        v-if="loadingDishes"
        class="loading-wrap"
      >
        <text class="loading-text">加载菜品中...</text>
      </view>
      <view
        v-else-if="dishes.length"
        class="dish-list"
      >
        <view
          v-for="dish in dishes"
          :key="dish.dishId"
          class="dish-item"
        >
          <DishCard :dish="dish" />
          <view class="dish-actions">
            <view
              v-if="getSelectedQuantity(dish.dishId) === 0"
              class="add-dish-btn"
              @tap="addDish(dish)"
            >
              <text class="add-dish-btn-text">加入</text>
            </view>
            <view
              v-else
              class="qty-control"
            >
              <view
                class="qty-btn"
                @tap="decreaseDish(dish.dishId)"
              >
                <text class="qty-btn-text">-</text>
              </view>
              <text class="qty-value">{{ getSelectedQuantity(dish.dishId) }}</text>
              <view
                class="qty-btn"
                @tap="increaseDish(dish)"
              >
                <text class="qty-btn-text">+</text>
              </view>
            </view>
          </view>
        </view>
      </view>
      <EmptyState
        v-else
        icon="🍽️"
        text="暂无菜品"
      />

      <!-- Bottom action -->
      <view class="bottom-bar">
        <view
          class="back-btn"
          @tap="step = 1"
        >
          <text class="back-btn-text">上一步</text>
        </view>
        <view
          class="submit-btn"
          :class="{ disabled: selectedDishes.length === 0 || submitting }"
          @tap="goToStep3"
        >
          <text class="submit-btn-text">
            {{ submitting ? '处理中...' : `确认下单 (${selectedDishes.length}道)` }}
          </text>
        </view>
      </view>
    </view>

    <!-- Step 3: Review & Confirm -->
    <view
      v-if="step === 3"
      class="step-content"
    >
      <!-- Role mode display -->
      <view class="review-section">
        <text class="review-section-title">用餐模式</text>
        <view class="mode-display">
          <text class="mode-display-icon">{{ currentModeInfo.icon }}</text>
          <text class="mode-display-title">{{ currentModeInfo.title }}</text>
        </view>
      </view>

      <!-- Selected dishes -->
      <view class="review-section">
        <text class="review-section-title">已选菜品</text>
        <view class="review-dishes">
          <view
            v-for="item in selectedDishes"
            :key="item.dishId"
            class="review-dish-item"
          >
            <view class="review-dish-info">
              <text class="review-dish-name">{{ item.name }}</text>
              <text class="review-dish-meta">{{ item.difficulty }} · {{ item.cookingTime }}分钟</text>
            </view>
            <view class="review-qty-control">
              <view
                class="review-qty-btn"
                @tap="decreaseDish(item.dishId)"
              >
                <text class="review-qty-btn-text">-</text>
              </view>
              <text class="review-qty-value">{{ item.quantity }}</text>
              <view
                class="review-qty-btn"
                @tap="increaseDish(item)"
              >
                <text class="review-qty-btn-text">+</text>
              </view>
            </view>
            <view
              class="remove-btn"
              @tap="removeDish(item.dishId)"
            >
              <text class="remove-btn-text">删除</text>
            </view>
          </view>
        </view>
      </view>

      <!-- Bottom action -->
      <view class="bottom-bar">
        <view
          class="back-btn"
          @tap="step = 2"
        >
          <text class="back-btn-text">返回修改</text>
        </view>
        <view
          class="submit-btn confirm"
          :class="{ disabled: selectedDishes.length === 0 || submitting }"
          @tap="submitOrder"
        >
          <text class="submit-btn-text">
            {{ submitting ? '提交中...' : '确认下单' }}
          </text>
        </view>
      </view>
    </view>

    <!-- Selected dishes popup (for step 2) -->
    <view
      v-if="showReview"
      class="popup-overlay"
      @tap="showReview = false"
    >
      <view
        class="popup-content"
        @tap.stop
      >
        <text class="popup-title">已选菜品</text>
        <scroll-view
          scroll-y
          class="popup-list"
        >
          <view
            v-for="item in selectedDishes"
            :key="item.dishId"
            class="popup-dish-item"
          >
            <text class="popup-dish-name">{{ item.name }}</text>
            <view class="popup-qty-control">
              <view
                class="popup-qty-btn"
                @tap="decreaseDish(item.dishId)"
              >
                <text class="popup-qty-btn-text">-</text>
              </view>
              <text class="popup-qty-value">{{ item.quantity }}</text>
              <view
                class="popup-qty-btn"
                @tap="increaseDish(item)"
              >
                <text class="popup-qty-btn-text">+</text>
              </view>
            </view>
          </view>
        </scroll-view>
        <view
          class="popup-close-btn"
          @tap="showReview = false"
        >
          <text class="popup-close-text">关闭</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import RoleModeSelector from '../../components/RoleModeSelector.vue'
import DishCard from '../../components/DishCard.vue'
import EmptyState from '../../components/EmptyState.vue'
import { getDishes } from '../../api/dish'
import type { DishItem } from '../../api/dish'
import { createOrder, updateOrderItems } from '../../api/order'
import { useUserStore } from '../../stores/user'

interface SelectedDish {
  dishId: number
  name: string
  difficulty: string
  cookingTime: number
  quantity: number
}

const userStore = useUserStore()

const step = ref(1)
const roleMode = ref('')
const dishes = ref<DishItem[]>([])
const loadingDishes = ref(false)
const submitting = ref(false)
const showReview = ref(false)
const activeCategory = ref('全部')

const categories = ['全部', '荤菜', '素菜', '汤', '主食']

const selectedDishes = ref<SelectedDish[]>([])

const MODE_INFO: Record<string, { icon: string; title: string }> = {
  self_order_partner_cook: { icon: '🍽️', title: '我点TA做' },
  partner_order_self_cook: { icon: '👨‍🍳', title: 'TA点我做' },
  together: { icon: '🤝', title: '一起做' },
  self_order_self_cook: { icon: '🙋', title: '自己做自己吃' },
}

const currentModeInfo = computed(() => MODE_INFO[roleMode.value] ?? { icon: '', title: '' })

function getSelectedQuantity(dishId: number): number {
  return selectedDishes.value.find(d => d.dishId === dishId)?.quantity ?? 0
}

function addDish(dish: DishItem) {
  selectedDishes.value.push({
    dishId: dish.dishId,
    name: dish.name,
    difficulty: dish.difficulty,
    cookingTime: dish.cookingTime,
    quantity: 1,
  })
}

function increaseDish(dish: DishItem | SelectedDish) {
  const existing = selectedDishes.value.find(d => d.dishId === dish.dishId)
  if (existing) {
    existing.quantity++
  } else if ('difficulty' in dish && 'cookingTime' in dish) {
    addDish(dish as DishItem)
  }
}

function decreaseDish(dishId: number) {
  const idx = selectedDishes.value.findIndex(d => d.dishId === dishId)
  if (idx >= 0) {
    if (selectedDishes.value[idx].quantity > 1) {
      selectedDishes.value[idx].quantity--
    } else {
      selectedDishes.value.splice(idx, 1)
    }
  }
}

function removeDish(dishId: number) {
  const idx = selectedDishes.value.findIndex(d => d.dishId === dishId)
  if (idx >= 0) {
    selectedDishes.value.splice(idx, 1)
  }
}

async function fetchDishes() {
  loadingDishes.value = true
  try {
    const res = await getDishes(activeCategory.value === '全部' ? undefined : activeCategory.value)
    if (res.success && res.data) {
      dishes.value = res.data
    }
  } catch {
    uni.showToast({ title: '加载菜品失败', icon: 'none' })
  } finally {
    loadingDishes.value = false
  }
}

function switchCategory(cat: string) {
  activeCategory.value = cat
  fetchDishes()
}

function goToStep2() {
  if (!roleMode.value) return
  step.value = 2
  fetchDishes()
}

function goToStep3() {
  if (selectedDishes.value.length === 0) return
  step.value = 3
}

function getDinerCookIds(): { diner_user_id?: number; cook_user_id?: number } {
  const myId = userStore.profile?.userId
  const partnerId = userStore.partner?.userId
  if (!myId) return {}

  switch (roleMode.value) {
    case 'self_order_partner_cook':
      return { diner_user_id: myId, cook_user_id: partnerId }
    case 'partner_order_self_cook':
      return { diner_user_id: partnerId, cook_user_id: myId }
    case 'together':
      return {}
    case 'self_order_self_cook':
      return { diner_user_id: myId, cook_user_id: myId }
    default:
      return {}
  }
}

async function submitOrder() {
  if (submitting.value || selectedDishes.value.length === 0) return
  submitting.value = true

  try {
    const { diner_user_id, cook_user_id } = getDinerCookIds()

    // 1. Create order with role mode
    const createRes = await createOrder({
      role_mode: roleMode.value,
      diner_user_id,
      cook_user_id,
    })

    if (!createRes.success || !createRes.data) {
      uni.showToast({ title: createRes.message || '创建订单失败', icon: 'none' })
      return
    }

    const orderId = createRes.data.orderId

    // 2. Add items to order
    const items = selectedDishes.value.map(d => ({
      dish_id: d.dishId,
      quantity: d.quantity,
      notes: '',
    }))

    const updateRes = await updateOrderItems(orderId, items)

    if (updateRes.success) {
      uni.showToast({ title: '下单成功', icon: 'success' })
      setTimeout(() => {
        uni.redirectTo({ url: `/pages/order/detail?id=${orderId}` })
      }, 1000)
    } else {
      uni.showToast({ title: updateRes.message || '添加菜品失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '操作失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

onLoad(() => {
  // Default role mode
  roleMode.value = 'self_order_partner_cook'
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 160rpx;
}

.step-content {
  padding: 30rpx;
}

/* Step 1 buttons */
.next-btn {
  margin-top: 40rpx;
  height: 88rpx;
  background-color: #ff6b81;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.next-btn.disabled {
  opacity: 0.5;
}

.next-btn-text {
  font-size: 32rpx;
  color: #fff;
  font-weight: bold;
}

/* Category tabs */
.category-tabs {
  white-space: nowrap;
  margin-bottom: 20rpx;
}

.cat-tab {
  display: inline-flex;
  padding: 12rpx 28rpx;
  border-radius: 30rpx;
  background-color: #fff;
  margin-right: 16rpx;
}

.cat-tab.active {
  background-color: #ff6b81;
}

.cat-tab-text {
  font-size: 26rpx;
  color: #666;
}

.cat-tab.active .cat-tab-text {
  color: #fff;
  font-weight: bold;
}

/* Dish list */
.loading-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #999;
}

.dish-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.dish-item {
  position: relative;
}

.dish-actions {
  position: absolute;
  right: 20rpx;
  bottom: 20rpx;
  display: flex;
  align-items: center;
}

.add-dish-btn {
  background-color: #ff6b81;
  padding: 8rpx 24rpx;
  border-radius: 20rpx;
}

.add-dish-btn-text {
  font-size: 24rpx;
  color: #fff;
  font-weight: bold;
}

.qty-control {
  display: flex;
  align-items: center;
  gap: 12rpx;
  background-color: rgba(255, 255, 255, 0.95);
  padding: 4rpx 8rpx;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.qty-btn {
  width: 48rpx;
  height: 48rpx;
  border-radius: 24rpx;
  background-color: #ff6b81;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qty-btn-text {
  font-size: 28rpx;
  color: #fff;
  font-weight: bold;
}

.qty-value {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  min-width: 36rpx;
  text-align: center;
}

/* Selected bar */
.selected-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #fff;
  padding: 20rpx 30rpx;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.selected-count {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
}

.review-btn {
  padding: 8rpx 24rpx;
  border: 2rpx solid #ff6b81;
  border-radius: 20rpx;
}

.review-btn-text {
  font-size: 24rpx;
  color: #ff6b81;
}

/* Bottom bar */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 120rpx;
  background-color: #fff;
  display: flex;
  align-items: center;
  padding: 0 30rpx;
  gap: 20rpx;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.back-btn {
  padding: 0 40rpx;
  height: 80rpx;
  border: 2rpx solid #ddd;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-btn-text {
  font-size: 28rpx;
  color: #666;
}

.submit-btn {
  flex: 1;
  height: 80rpx;
  background-color: #ff6b81;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.submit-btn.confirm {
  background-color: #ff4757;
}

.submit-btn.disabled {
  opacity: 0.5;
}

.submit-btn-text {
  font-size: 30rpx;
  color: #fff;
  font-weight: bold;
}

/* Review sections (Step 3) */
.review-section {
  background-color: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.review-section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 20rpx;
}

.mode-display {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.mode-display-icon {
  font-size: 48rpx;
}

.mode-display-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #ff6b81;
}

.review-dishes {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.review-dish-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.review-dish-item:last-child {
  border-bottom: none;
}

.review-dish-info {
  flex: 1;
}

.review-dish-name {
  font-size: 28rpx;
  color: #333;
  font-weight: 600;
  display: block;
  margin-bottom: 4rpx;
}

.review-dish-meta {
  font-size: 22rpx;
  color: #999;
}

.review-qty-control {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.review-qty-btn {
  width: 44rpx;
  height: 44rpx;
  border-radius: 22rpx;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.review-qty-btn-text {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
}

.review-qty-value {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  min-width: 36rpx;
  text-align: center;
}

.remove-btn {
  padding: 8rpx 16rpx;
}

.remove-btn-text {
  font-size: 24rpx;
  color: #ff4757;
}

/* Popup overlay */
.popup-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.popup-content {
  width: 80%;
  max-height: 70vh;
  background-color: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  display: flex;
  flex-direction: column;
}

.popup-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 20rpx;
  text-align: center;
}

.popup-list {
  max-height: 50vh;
}

.popup-dish-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.popup-dish-item:last-child {
  border-bottom: none;
}

.popup-dish-name {
  font-size: 28rpx;
  color: #333;
  flex: 1;
}

.popup-qty-control {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.popup-qty-btn {
  width: 44rpx;
  height: 44rpx;
  border-radius: 22rpx;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.popup-qty-btn-text {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
}

.popup-qty-value {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  min-width: 36rpx;
  text-align: center;
}

.popup-close-btn {
  margin-top: 20rpx;
  height: 72rpx;
  background-color: #f5f5f5;
  border-radius: 36rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.popup-close-text {
  font-size: 28rpx;
  color: #666;
}
</style>
