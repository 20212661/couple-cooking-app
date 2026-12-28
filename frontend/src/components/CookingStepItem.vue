<template>
  <view
    class="cooking-step"
    :class="{ checked: step.checked, next: isNext }"
    @tap="emit('toggle', step)"
  >
    <text class="step-number">{{ step.stepNumber }}</text>

    <view class="step-content">
      <text
        v-if="isNext"
        class="step-tag"
      >
        下一步
      </text>
      <text class="step-desc">{{ step.description }}</text>
      <text
        v-if="step.checkedAt"
        class="step-time"
      >
        {{ formatClock(step.checkedAt) }} 完成
      </text>
    </view>

    <ClaimTag
      :assignee-user-id="step.assigneeUserId"
      :assigned-by-user-id="step.assignedByUserId"
      :locked="step.checked || locked"
      @assign="(assignee) => emit('assign', step, assignee)"
    />

    <view class="check-btn">
      <text v-if="step.checked">✓</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { CookingStepData } from '../api/cooking'
import type { Assignee } from '../api/shopping'
import ClaimTag from './ClaimTag.vue'
import { formatClock } from '../utils/time'

defineProps<{
  step: CookingStepData
  /** 这道菜里第一个没做的步骤 */
  isNext: boolean
  /** 订单已结束，不能再改分工 */
  locked: boolean
}>()

const emit = defineEmits<{
  toggle: [step: CookingStepData]
  assign: [step: CookingStepData, assignee: Assignee | null]
}>()
</script>

<style scoped>
.cooking-step {
  display: flex;
  align-items: flex-start;
  gap: 24rpx;
  padding: 28rpx 0;
}

.step-number {
  flex-shrink: 0;
  width: 48rpx;
  height: 48rpx;
  font-size: 26rpx;
  font-weight: 700;
  line-height: 48rpx;
  text-align: center;
  color: var(--ink-3);
  background-color: var(--fill);
  border-radius: 50%;
}

.cooking-step.next .step-number {
  color: var(--on-primary);
  background-color: var(--primary);
}

.step-content {
  flex: 1;
  min-width: 0;
}

.step-tag {
  display: inline-block;
  padding: 0 12rpx;
  margin-bottom: 8rpx;
  font-size: 20rpx;
  line-height: 34rpx;
  color: #ffffff;
  background-color: var(--love);
  border-radius: 17rpx;
}

.step-desc {
  display: block;
  font-size: 29rpx;
  line-height: 1.65;
  color: var(--ink-2);
}

.cooking-step.next .step-desc {
  font-weight: 500;
  color: var(--ink);
}

.cooking-step.checked .step-desc {
  color: var(--ink-3);
}

.step-time {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  color: var(--ink-3);
}

.check-btn {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 44rpx;
  height: 44rpx;
  margin-top: 2rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: var(--on-primary);
  border: 3rpx solid var(--control);
  border-radius: 50%;
}

.cooking-step.next .check-btn {
  border-color: var(--outline);
}

.cooking-step.checked .check-btn {
  background-color: var(--primary);
  border-color: var(--outline);
}
</style>
