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
      <view class="ui-card">
        <view class="progress-header">
          <image
            class="progress-icon"
            src="/static/icon/cooking.png"
            mode="aspectFit"
          />
          <text class="ui-h2">{{ doneText || '烹饪进度' }}</text>
          <text class="progress-count">{{ progress.completed }}/{{ progress.total }}</text>
        </view>
        <ProgressBar
          :done="progress.completed"
          :total="progress.total"
        />
      </view>

      <view
        v-for="dish in dishes"
        :key="dish.dishId"
        class="ui-card dish-group"
      >
        <view class="dish-header">
          <image
            class="dish-thumb"
            :src="dishImage({ name: dish.dishName, imageUrl: dish.imageUrl, category: dish.category })"
            mode="aspectFill"
          />
          <text class="ui-h2 dish-title">{{ dish.dishName }}</text>
          <text class="ui-hint">{{ dish.steps.filter((s) => s.checked).length }}/{{ dish.steps.length }}</text>
        </view>
        <CookingStepItem
          v-for="step in dish.steps"
          :key="step.stepId"
          :step="step"
          :is-next="orderStatus === 'cooking' && step.stepId === dish.steps.find((s) => !s.checked)?.stepId"
          :locked="orderStatus !== 'cooking'"
          @toggle="handleToggle"
          @claim="handleClaim"
        />
        <text
          v-if="claimDishLabel(dish)"
          class="claim-dish"
          @tap="handleClaimDish(dish.dishId)"
        >
          {{ claimDishLabel(dish) }}
        </text>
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
import { checkCookingStep, claimCookingStep, claimDishSteps, getCookingSteps } from '../../api/cooking'
import type { CookingStepData, CookingStepsResponse, DishStepsGroup } from '../../api/cooking'
import { completeOrder } from '../../api/order'
import CookingStepItem from '../../components/CookingStepItem.vue'
import EmptyState from '../../components/EmptyState.vue'
import ProgressBar from '../../components/ProgressBar.vue'
import { useUserStore } from '../../stores/user'
import { dishImage } from '../../utils/dish'
import { usePolling } from '../../utils/polling'

const userStore = useUserStore()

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

function setSteps(data: CookingStepsResponse) {
  dishes.value = data.dishes
  orderStatus.value = data.status
}

async function loadSteps() {
  loading.value = true
  error.value = ''
  try {
    const res = await getCookingSteps(orderId.value)
    if (res.success && res.data) {
      setSteps(res.data)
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

async function refreshSteps() {
  // 已结束的订单不会再变
  if (loading.value || error.value || orderStatus.value !== 'cooking') return
  const changesBefore = localChanges
  const res = await getCookingSteps(orderId.value)
  if (res.success && res.data && changesBefore === localChanges) setSteps(res.data)
}

usePolling(refreshSteps)

/** 用服务端返回的最新内容更新一个步骤 */
function applyStep(updated: CookingStepData) {
  localChanges += 1
  for (const dish of dishes.value) {
    const idx = dish.steps.findIndex((s) => s.stepId === updated.stepId)
    if (idx !== -1) dish.steps[idx] = updated
  }
}

async function handleToggle(step: CookingStepData) {
  try {
    const res = await checkCookingStep(step.stepId, !step.checked)
    if (res.success && res.data) {
      applyStep(res.data)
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

async function handleClaim(step: CookingStepData, claimed: boolean) {
  try {
    const res = await claimCookingStep(step.stepId, claimed)
    if (res.success && res.data) {
      applyStep(res.data)
    } else {
      uni.showToast({ title: res.message || '操作失败', icon: 'none' })
      // 多半是对方抢先认领了，马上显示最新的分工
      await refreshSteps()
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}

/** 一次认领一道菜的入口文案；只剩一步时直接点那一步即可，不用显示 */
function claimDishLabel(dish: DishStepsGroup): string {
  if (!userStore.partner || orderStatus.value !== 'cooking') return ''
  const free = dish.steps.filter((s) => !s.checked && s.assigneeUserId === null)
  if (free.length < 2) return ''
  return free.length === dish.steps.length ? '这道菜我来' : '剩下的我来'
}

async function handleClaimDish(dishId: number) {
  try {
    const res = await claimDishSteps(orderId.value, dishId)
    if (res.success && res.data) {
      localChanges += 1
      setSteps(res.data)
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
  align-items: center;
  gap: 14rpx;
  margin-bottom: 18rpx;
}

.progress-header .ui-h2 {
  flex: 1;
}

.progress-icon {
  width: 68rpx;
  height: 68rpx;
}

.progress-count {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--accent);
}

.dish-group {
  padding: 24rpx 12rpx 16rpx;
  margin-top: 20rpx;
}

.claim-dish {
  display: block;
  padding: 24rpx 0;
  margin: 8rpx 24rpx 0;
  font-size: 28rpx;
  text-align: center;
  color: var(--accent);
  border-top: 1px solid var(--line);
}

.dish-header {
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 0 16rpx;
  margin-bottom: 12rpx;
}

.dish-thumb {
  width: 80rpx;
  height: 80rpx;
  border-radius: 18rpx;
}

.dish-title {
  flex: 1;
  min-width: 0;
}
</style>
