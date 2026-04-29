<template>
  <view class="page">
    <!-- Loading -->
    <view
      v-if="loading && !dish"
      class="loading-wrap"
    >
      <text class="loading-text">加载中...</text>
    </view>

    <template v-else-if="dish">
      <!-- Hero Image -->
      <view class="hero">
        <image
          v-if="dish.imageUrl"
          class="hero-image"
          :src="dish.imageUrl"
          mode="aspectFill"
        />
        <view
          v-else
          class="hero-placeholder"
        >
          <text class="hero-placeholder-text">{{ dish.name.slice(0, 1) }}</text>
        </view>
        <!-- Overlay info -->
        <view class="hero-overlay">
          <text class="dish-name">{{ dish.name }}</text>
          <view class="dish-tags">
            <view class="tag">
              <text class="tag-text">{{ dish.category }}</text>
            </view>
            <view class="tag">
              <text class="tag-text">{{ difficultyIcon }} {{ dish.difficulty }}</text>
            </view>
            <view class="tag">
              <text class="tag-text">⏱ {{ dish.cookingTime }}分钟</text>
            </view>
          </view>
        </view>
      </view>

      <!-- Description -->
      <view
        v-if="dish.description"
        class="section"
      >
        <text class="section-title">简介</text>
        <text class="description">{{ dish.description }}</text>
      </view>

      <!-- Cooking Steps -->
      <view
        v-if="dish.steps && dish.steps.length"
        class="section"
      >
        <text class="section-title">烹饪步骤</text>
        <view class="steps-list">
          <view
            v-for="step in dish.steps"
            :key="step.stepId"
            class="step-item"
          >
            <view class="step-number">
              <text class="step-number-text">{{ step.stepNumber }}</text>
            </view>
            <view class="step-content">
              <text class="step-desc">{{ step.description }}</text>
              <text
                v-if="step.durationMinutes"
                class="step-duration"
              >
                约 {{ step.durationMinutes }} 分钟
              </text>
            </view>
          </view>
        </view>
      </view>
    </template>

    <!-- Error state -->
    <view
      v-else
      class="error-wrap"
    >
      <text class="error-text">菜品不存在或加载失败</text>
    </view>

    <!-- Bottom Action Bar -->
    <view
      v-if="dish"
      class="bottom-bar"
    >
      <view class="quantity-control">
        <view
          class="qty-btn"
          @tap="decreaseQuantity"
        >
          <text class="qty-btn-text">-</text>
        </view>
        <text class="qty-value">{{ quantity }}</text>
        <view
          class="qty-btn"
          @tap="increaseQuantity"
        >
          <text class="qty-btn-text">+</text>
        </view>
      </view>
      <view
        class="add-btn"
        :class="{ disabled: adding }"
        @tap="addToOrder"
      >
        <text class="add-btn-text">{{ adding ? '加入中...' : '加入本餐' }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDishDetail } from '../../api/dish'
import type { DishDetail } from '../../api/dish'
import { getCurrentOrder, createOrder, updateOrderItems } from '../../api/order'

const dish = ref<DishDetail | null>(null)
const loading = ref(true)
const quantity = ref(1)
const adding = ref(false)
const dishId = ref(0)

const difficultyIcon = computed(() => {
  if (!dish.value) return ''
  const map: Record<string, string> = {
    '简单': '🟢',
    '中等': '🟡',
    '困难': '🔴',
  }
  return map[dish.value.difficulty] ?? '⚪'
})

async function fetchDish(id: number) {
  loading.value = true
  try {
    const res = await getDishDetail(id)
    if (res.success && res.data) {
      dish.value = res.data
    }
  } catch {
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

function increaseQuantity() {
  if (quantity.value < 10) {
    quantity.value++
  }
}

function decreaseQuantity() {
  if (quantity.value > 1) {
    quantity.value--
  }
}

async function addToOrder() {
  if (adding.value || !dish.value) return
  adding.value = true

  try {
    // 1. Try to get current draft order
    const currentRes = await getCurrentOrder()
    let orderId: number
    let currentItems: { dish_id: number; quantity: number; notes: string }[] = []

    if (currentRes.success && currentRes.data && currentRes.data.status === 'draft') {
      // Use existing draft order
      orderId = currentRes.data.orderId
      currentItems = currentRes.data.items.map(item => ({
        dish_id: item.dishId,
        quantity: item.quantity,
        notes: item.notes,
      }))
    } else {
      // No draft order — create one with default role_mode
      const createRes = await createOrder({ role_mode: 'self_order_partner_cook' })
      if (!createRes.success || !createRes.data) {
        uni.showToast({ title: createRes.message || '创建订单失败', icon: 'none' })
        return
      }
      orderId = createRes.data.orderId
    }

    // 2. Check if dish already in order, update quantity if so
    const existingIdx = currentItems.findIndex(i => i.dish_id === dishId.value)
    if (existingIdx >= 0) {
      currentItems[existingIdx].quantity += quantity.value
    } else {
      currentItems.push({
        dish_id: dishId.value,
        quantity: quantity.value,
        notes: '',
      })
    }

    // 3. Update order items
    const updateRes = await updateOrderItems(orderId, currentItems)
    if (updateRes.success) {
      uni.showToast({ title: '已加入本餐', icon: 'success' })
      setTimeout(() => {
        uni.navigateBack()
      }, 1000)
    } else {
      uni.showToast({ title: updateRes.message || '加入失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '操作失败', icon: 'none' })
  } finally {
    adding.value = false
  }
}

onLoad((options) => {
  const id = Number(options?.id)
  if (!id) {
    loading.value = false
    return
  }
  dishId.value = id
  fetchDish(id)
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
  padding-bottom: 140rpx;
}

.loading-wrap,
.error-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.loading-text,
.error-text {
  font-size: 28rpx;
  color: #999;
}

/* Hero Section */
.hero {
  position: relative;
  width: 100%;
  height: 500rpx;
}

.hero-image {
  width: 100%;
  height: 100%;
}

.hero-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-placeholder-text {
  font-size: 160rpx;
  color: #fff;
  font-weight: bold;
  text-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
}

.hero-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 40rpx 30rpx;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.6));
}

.dish-name {
  font-size: 44rpx;
  font-weight: bold;
  color: #fff;
  display: block;
  margin-bottom: 16rpx;
}

.dish-tags {
  display: flex;
  gap: 12rpx;
}

.tag {
  background-color: rgba(255, 255, 255, 0.25);
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
}

.tag-text {
  font-size: 22rpx;
  color: #fff;
}

/* Sections */
.section {
  margin: 24rpx 30rpx;
  background-color: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 20rpx;
}

.description {
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
}

/* Steps */
.steps-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.step-item {
  display: flex;
  gap: 20rpx;
  align-items: flex-start;
}

.step-number {
  width: 48rpx;
  height: 48rpx;
  background-color: #ff6b81;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.step-number-text {
  font-size: 24rpx;
  color: #fff;
  font-weight: bold;
}

.step-content {
  flex: 1;
  padding-top: 4rpx;
}

.step-desc {
  font-size: 28rpx;
  color: #333;
  line-height: 1.6;
  display: block;
}

.step-duration {
  font-size: 22rpx;
  color: #999;
  margin-top: 8rpx;
  display: block;
}

/* Bottom Bar */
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
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.05);
  gap: 20rpx;
}

.quantity-control {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.qty-btn {
  width: 56rpx;
  height: 56rpx;
  border-radius: 28rpx;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qty-btn-text {
  font-size: 32rpx;
  color: #333;
  font-weight: bold;
}

.qty-value {
  font-size: 32rpx;
  color: #333;
  font-weight: bold;
  min-width: 40rpx;
  text-align: center;
}

.add-btn {
  flex: 1;
  height: 80rpx;
  background-color: #ff6b81;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-btn.disabled {
  opacity: 0.6;
}

.add-btn-text {
  font-size: 30rpx;
  color: #fff;
  font-weight: bold;
}
</style>
