<template>
  <view class="order-status-bar">
    <view
      v-for="(step, index) in STEPS"
      :key="step.status"
      class="status-step"
      :class="{ done: index < currentIndex, current: index === currentIndex }"
    >
      <view class="step-line" />
      <text class="step-label">{{ step.label }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const STEPS = [
  { status: 'draft', label: '选菜' },
  { status: 'pending_confirm', label: '待确认' },
  { status: 'waiting_shopping', label: '买菜' },
  { status: 'cooking', label: '做饭' },
  { status: 'completed', label: '完成' },
]

const props = defineProps<{
  status: string
}>()

const currentIndex = computed(() => Math.max(0, STEPS.findIndex((s) => s.status === props.status)))
</script>

<style scoped>
.order-status-bar {
  display: flex;
  gap: 10rpx;
}

.status-step {
  flex: 1;
}

.step-line {
  height: 6rpx;
  background-color: var(--line);
  border-radius: 3rpx;
}

.step-label {
  display: block;
  margin-top: 14rpx;
  font-size: 22rpx;
  color: var(--ink-3);
}

.status-step.done .step-line {
  background-color: var(--ink);
}

.status-step.current .step-line {
  background-color: var(--primary);
}

.status-step.done .step-label {
  color: var(--ink-2);
}

.status-step.current .step-label {
  font-weight: 600;
  color: var(--ink);
}
</style>
