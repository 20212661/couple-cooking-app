<template>
  <view
    class="order-status-bar"
    :class="{ compact }"
  >
    <view
      v-for="(step, index) in STEPS"
      :key="step.status"
      class="status-step"
      :class="{ done: index < currentIndex, current: index === currentIndex }"
    >
      <view class="step-line" />
      <view class="step-dot">
        <image
          v-if="!compact"
          class="step-icon"
          :src="statusIcon(step.status)"
          mode="aspectFit"
        />
      </view>
      <text class="step-label">{{ step.label }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { statusIcon } from '../utils/order'

const STEPS = [
  { status: 'draft', label: '选菜' },
  { status: 'pending_confirm', label: '待确认' },
  { status: 'waiting_shopping', label: '买菜' },
  { status: 'cooking', label: '做饭' },
  { status: 'completed', label: '完成' },
]

const props = defineProps<{
  status: string
  /** 只显示小圆点，用在卡片里 */
  compact?: boolean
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
  top: 38rpx;
  right: 50%;
  width: 100%;
  height: 6rpx;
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
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80rpx;
  height: 80rpx;
  background-color: var(--fill);
  border: 4rpx solid var(--surface);
  border-radius: 50%;
}

.step-icon {
  width: 48rpx;
  height: 48rpx;
  filter: grayscale(1);
  opacity: 0.45;
}

.step-label {
  margin-top: 6rpx;
  font-size: 23rpx;
  color: var(--ink-3);
}

.status-step.done .step-line,
.status-step.current .step-line {
  background-color: var(--highlight);
}

.status-step.done .step-dot {
  background-color: var(--accent-soft);
}

.status-step.current .step-dot {
  background-color: var(--accent-soft);
  border-color: var(--highlight);
}

.status-step.done .step-icon,
.status-step.current .step-icon {
  filter: none;
  opacity: 1;
}

.status-step.current .step-label {
  font-weight: 700;
  color: var(--accent);
}

.compact .step-line {
  top: 9rpx;
}

.compact .step-dot {
  width: 24rpx;
  height: 24rpx;
  background-color: var(--line);
}

.compact .status-step.done .step-dot,
.compact .status-step.current .step-dot {
  background-color: var(--highlight);
}

.compact .status-step.current .step-dot {
  border-color: var(--accent-soft);
}
</style>
