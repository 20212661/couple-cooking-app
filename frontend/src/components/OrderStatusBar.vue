<template>
  <view class="order-status-bar">
    <view
      v-for="(step, index) in STEPS"
      :key="step.status"
      class="status-step"
      :class="{ done: index < currentIndex, current: index === currentIndex }"
    >
      <view class="step-line" />
      <view class="step-dot" />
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
}

.status-step {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
}

/* 连到上一步的线 */
.step-line {
  position: absolute;
  top: 10rpx;
  right: 50%;
  width: 100%;
  height: 4rpx;
  background-color: var(--line);
}

.status-step:first-child .step-line {
  display: none;
}

.step-dot {
  position: relative;
  /* 盖住下一步画过来的连线 */
  z-index: 1;
  box-sizing: border-box;
  width: 24rpx;
  height: 24rpx;
  background-color: var(--line);
  border: 4rpx solid var(--surface);
  border-radius: 50%;
}

.step-label {
  margin-top: 8rpx;
  font-size: 23rpx;
  color: var(--ink-3);
}

.status-step.done .step-line,
.status-step.current .step-line,
.status-step.done .step-dot {
  background-color: var(--highlight);
}

.status-step.current .step-dot {
  background-color: var(--surface);
  border: 7rpx solid var(--highlight);
}

.status-step.current .step-label {
  font-weight: 700;
  color: var(--accent);
}
</style>
