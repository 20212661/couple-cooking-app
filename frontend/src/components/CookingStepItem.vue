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
  gap: 20rpx;
  padding: 26rpx 24rpx;
  border-radius: 20rpx;
}

.cooking-step.next {
  --tag-bg: var(--surface);

  background-color: var(--accent-soft);
}

.step-number {
  flex-shrink: 0;
  width: 40rpx;
  font-size: 34rpx;
  font-weight: 600;
  line-height: 44rpx;
  color: var(--ink-3);
}

.cooking-step.next .step-number {
  color: var(--accent);
}

.step-content {
  flex: 1;
  min-width: 0;
}

.step-tag {
  display: block;
  margin-bottom: 4rpx;
  font-size: 23rpx;
  font-weight: 500;
  color: var(--accent);
}

.step-desc {
  display: block;
  font-size: 30rpx;
  line-height: 1.6;
  color: var(--ink);
}

.cooking-step.checked .step-desc {
  color: var(--ink-3);
}

.step-time {
  display: block;
  margin-top: 4rpx;
  font-size: 23rpx;
  color: var(--done);
}

.check-btn {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 48rpx;
  height: 48rpx;
  font-size: 28rpx;
  color: #ffffff;
  border: 1px solid var(--control);
  border-radius: 50%;
}

.cooking-step.next .check-btn {
  border-color: var(--highlight);
}

.cooking-step.checked .check-btn {
  background-color: var(--done);
  border-color: var(--done);
}
</style>
