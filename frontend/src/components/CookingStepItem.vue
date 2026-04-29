<template>
  <view
    class="cooking-step"
    :class="{ checked: step.checked }"
  >
    <!-- Step Number Circle -->
    <view
      class="step-number"
      :class="{ active: step.checked }"
    >
      <text class="step-num-text">{{ step.stepNumber }}</text>
    </view>

    <!-- Step Content -->
    <view class="step-content">
      <text class="step-desc">{{ step.description }}</text>
      <text
        v-if="step.checkedAt"
        class="step-time"
      >
        {{ formatTime(step.checkedAt) }}
      </text>
    </view>

    <!-- Check Button -->
    <view
      class="check-btn"
      :class="{ active: step.checked }"
      @tap="emit('toggle', step)"
    >
      <text class="check-icon">{{ step.checked ? '✓' : '' }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { CookingStepData } from '../api/cooking'

defineProps<{
  step: CookingStepData
}>()

const emit = defineEmits<{
  toggle: [step: CookingStepData]
}>()

function formatTime(isoStr: string): string {
  const d = new Date(isoStr + 'Z')
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  return `${h}:${m} 完成`
}
</script>

<style scoped>
.cooking-step {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  background-color: #fff;
  border-radius: 16rpx;
  gap: 20rpx;
}

.cooking-step.checked {
  opacity: 0.65;
}

.step-number {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.step-number.active {
  background: linear-gradient(135deg, #ff6b81, #ff8e9e);
}

.step-num-text {
  font-size: 26rpx;
  font-weight: bold;
  color: #999;
}

.step-number.active .step-num-text {
  color: #fff;
}

.step-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.step-desc {
  font-size: 28rpx;
  color: #333;
  line-height: 1.5;
}

.checked .step-desc {
  text-decoration: line-through;
  color: #999;
}

.step-time {
  font-size: 22rpx;
  color: #ff6b81;
}

.check-btn {
  width: 52rpx;
  height: 52rpx;
  border-radius: 50%;
  border: 3rpx solid #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.check-btn.active {
  background-color: #ff6b81;
  border-color: #ff6b81;
}

.check-icon {
  font-size: 28rpx;
  color: #fff;
  font-weight: bold;
}
</style>
