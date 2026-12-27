<template>
  <view class="ui-page with-bar">
    <view
      v-if="loading"
      class="ui-state"
    >
      <text>加载中...</text>
    </view>

    <view
      v-else-if="error"
      class="ui-state"
    >
      <text>{{ error }}</text>
      <view
        class="ui-btn"
        @tap="loadSteps"
      >
        <text>重试</text>
      </view>
    </view>

    <template v-else>
      <view class="progress-header">
        <text class="ui-h2">{{ doneText || '烹饪进度' }}</text>
        <text class="progress-count">{{ progress.completed }}/{{ progress.total }}</text>
      </view>
      <ProgressBar
        :done="progress.completed"
        :total="progress.total"
      />

      <view
        v-for="dish in dishes"
        :key="dish.dishId"
        class="ui-card dish-group"
      >
        <view class="dish-header">
          <text class="ui-h2">{{ dish.dishName }}</text>
          <text class="ui-hint">{{ dish.steps.filter((s) => s.checked).length }}/{{ dish.steps.length }}</text>
        </view>
        <CookingStepItem
          v-for="step in dish.steps"
          :key="step.stepId"
          :step="step"
          :is-next="orderStatus === 'cooking' && step.stepId === dish.steps.find((s) => !s.checked)?.stepId"
          @toggle="handleToggle"
        />
      </view>

      <EmptyState
        v-if="dishes.length === 0"
        text="还没有烹饪步骤"
      />

      <view
        v-if="progress.allDone && orderStatus === 'cooking'"
        class="ui-bar"
      >
        <view
          class="ui-btn primary grow"
          @tap="handleComplete"
        >
          <text>标记订单完成</text>
        </view>
      </view>
    </template>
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
import ProgressBar from '../../components/ProgressBar.vue'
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
.progress-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.progress-count {
  font-size: 30rpx;
  color: var(--ink-2);
}

.dish-group {
  padding: 32rpx 16rpx 16rpx;
  margin-top: 32rpx;
}

.dish-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 0 24rpx;
  margin-bottom: 12rpx;
}
</style>
