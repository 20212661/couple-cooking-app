<template>
  <view class="cooking-page">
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
        @tap="loadSteps"
      >
        <text class="retry-btn-text">重试</text>
      </view>
    </view>

    <!-- Content -->
    <view
      v-else
      class="cooking-content"
    >
      <!-- Progress Card -->
      <view class="progress-card">
        <view class="progress-header">
          <text class="progress-label">烹饪进度</text>
          <text class="progress-count">{{ progress.completed }}/{{ progress.total }}</text>
        </view>
        <view class="progress-bar">
          <view
            class="progress-fill"
            :style="{ width: progressPercent + '%' }"
          />
        </view>
        <text
          v-if="doneText"
          class="progress-done"
        >
          {{ doneText }}
        </text>
      </view>

      <!-- Dish Groups -->
      <view
        v-for="dish in dishes"
        :key="dish.dishId"
        class="dish-group"
      >
        <view class="dish-header">
          <text class="dish-name">{{ dish.dishName }}</text>
          <text class="dish-progress">
            {{ dish.steps.filter((s) => s.checked).length }}/{{ dish.steps.length }}
          </text>
        </view>
        <view class="steps-list">
          <CookingStepItem
            v-for="step in dish.steps"
            :key="step.stepId"
            :step="step"
            @toggle="handleToggle"
          />
        </view>
      </view>

      <!-- Empty State -->
      <EmptyState
        v-if="dishes.length === 0"
        icon="🍳"
        text="还没有烹饪步骤"
      />

      <!-- Complete Button -->
      <view
        v-if="progress.allDone && orderStatus === 'cooking'"
        class="complete-bar"
      >
        <view
          class="complete-btn"
          @tap="handleComplete"
        >
          <text class="complete-btn-text">标记订单完成</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getCookingSteps, checkCookingStep } from '../../api/cooking'
import type { DishStepsGroup } from '../../api/cooking'
import { completeOrder } from '../../api/order'
import CookingStepItem from '../../components/CookingStepItem.vue'
import EmptyState from '../../components/EmptyState.vue'
import { usePolling } from '../../utils/polling'
import type { CookingStepData } from '../../api/cooking'

const orderId = ref<number>(0)
const orderStatus = ref('')
const dishes = ref<DishStepsGroup[]>([])
const loading = ref(true)
const error = ref('')

const progress = computed(() => {
  let total = 0
  let completed = 0
  for (const dish of dishes.value) {
    total += dish.steps.length
    completed += dish.steps.filter((s) => s.checked).length
  }
  return {
    total,
    completed,
    allDone: total > 0 && completed === total,
  }
})

const progressPercent = computed(() =>
  progress.value.total === 0 ? 0 : Math.round((progress.value.completed / progress.value.total) * 100)
)

const doneText = computed(() => {
  if (orderStatus.value === 'completed') return '这餐已完成，好吃！'
  if (orderStatus.value === 'cancelled') return '订单已取消'
  return progress.value.allDone ? '全部完成啦！真棒！' : ''
})

onLoad((options) => {
  if (options?.id) {
    orderId.value = Number(options.id)
  }
})

onMounted(() => {
  if (orderId.value) {
    loadSteps()
  } else {
    error.value = '订单ID无效'
    loading.value = false
  }
})

async function loadSteps() {
  loading.value = true
  error.value = ''
  try {
    const res = await getCookingSteps(orderId.value)
    if (res.success && res.data) {
      dishes.value = res.data.dishes
      orderStatus.value = res.data.status
    } else {
      error.value = res.message || '加载失败'
    }
  } catch {
    error.value = '网络错误，请稍后重试'
  } finally {
    loading.value = false
  }
}

/** 本页每次修改成功后递增，用来丢弃修改之前发出、之后才返回的刷新结果 */
let localChanges = 0

usePolling(async () => {
  // 已结束的订单不会再变
  if (loading.value || error.value || orderStatus.value !== 'cooking') return
  const changesBefore = localChanges
  const res = await getCookingSteps(orderId.value)
  if (res.success && res.data && changesBefore === localChanges) {
    dishes.value = res.data.dishes
    orderStatus.value = res.data.status
  }
})

async function handleToggle(step: CookingStepData) {
  try {
    const res = await checkCookingStep(step.stepId, !step.checked)
    if (res.success && res.data) {
      localChanges += 1
      // Update the step in local state
      for (const dish of dishes.value) {
        const idx = dish.steps.findIndex((s) => s.stepId === step.stepId)
        if (idx !== -1) {
          dish.steps[idx] = {
            stepId: res.data.stepId,
            stepNumber: res.data.stepNumber,
            description: res.data.description,
            checked: res.data.checked,
            checkedAt: res.data.checkedAt,
          }
          break
        }
      }
      // Show hint when all done
      if (res.data.allStepsDone) {
        uni.showToast({ title: '所有步骤已完成！', icon: 'success' })
      }
    } else {
      uni.showToast({ title: res.message || '操作失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}

async function handleComplete() {
  try {
    const res = await completeOrder(orderId.value)
    if (res.success) {
      localChanges += 1
      orderStatus.value = 'completed'
      uni.showToast({ title: '订单已完成！', icon: 'success' })
      setTimeout(() => {
        // 本页从订单详情进入，返回即可（详情会在 onShow 中刷新），避免页面栈里出现两个详情
        uni.navigateBack()
      }, 1500)
    } else {
      uni.showToast({ title: res.message || '操作失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}
</script>

<style scoped>
.cooking-page {
  min-height: 100vh;
  background-color: #f5f5f5;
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

.cooking-content {
  padding: 20rpx;
  padding-bottom: 200rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

/* Progress Card */
.progress-card {
  background-color: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.progress-label {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}

.progress-count {
  font-size: 28rpx;
  color: #ff6b81;
  font-weight: bold;
}

.progress-bar {
  height: 16rpx;
  background-color: #f0f0f0;
  border-radius: 8rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #ff6b81, #ff8e9e);
  border-radius: 8rpx;
  transition: width 0.3s;
}

.progress-done {
  display: block;
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #ff6b81;
  text-align: center;
}

/* Dish Group */
.dish-group {
  background-color: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.dish-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  padding-bottom: 16rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.dish-name {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.dish-progress {
  font-size: 24rpx;
  color: #ff6b81;
}

.steps-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

/* Complete Bar */
.complete-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx 24rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background-color: #fff;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.complete-btn {
  width: 100%;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #ff6b81, #ff8e9e);
  border-radius: 16rpx;
}

.complete-btn-text {
  font-size: 32rpx;
  color: #fff;
  font-weight: bold;
}
</style>
