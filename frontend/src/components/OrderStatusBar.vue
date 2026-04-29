<template>
  <view class="order-status-bar">
    <view
      v-for="(step, index) in steps"
      :key="step.status"
      class="status-step"
    >
      <view
        class="step-dot"
        :class="{
          active: index <= currentIndex,
          current: index === currentIndex,
        }"
      >
        <text class="dot-icon">{{ index <= currentIndex ? step.doneIcon : step.icon }}</text>
      </view>
      <text
        class="step-label"
        :class="{ active: index <= currentIndex, current: index === currentIndex }"
      >
        {{ step.label }}
      </text>
      <view
        v-if="index < steps.length - 1"
        class="step-line"
        :class="{ active: index < currentIndex }"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  status: string
}>()

interface StatusStep {
  status: string
  label: string
  icon: string
  doneIcon: string
}

const steps: StatusStep[] = [
  { status: 'draft', label: '选菜', icon: '○', doneIcon: '●' },
  { status: 'pending_confirm', label: '待确认', icon: '○', doneIcon: '●' },
  { status: 'waiting_shopping', label: '买菜', icon: '○', doneIcon: '●' },
  { status: 'cooking', label: '做饭', icon: '○', doneIcon: '●' },
  { status: 'completed', label: '完成', icon: '○', doneIcon: '✓' },
]

const currentIndex = computed(() => {
  const idx = steps.findIndex(s => s.status === props.status)
  return idx >= 0 ? idx : 0
})
</script>

<style scoped>
.order-status-bar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 30rpx 20rpx;
  background-color: #fff;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.status-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
}

.step-dot {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: #eee;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10rpx;
}

.step-dot.active {
  background-color: #ff6b81;
}

.step-dot.current {
  background-color: #ff6b81;
  box-shadow: 0 0 0 6rpx rgba(255, 107, 129, 0.3);
}

.dot-icon {
  font-size: 22rpx;
  color: #fff;
}

.step-label {
  font-size: 20rpx;
  color: #999;
  text-align: center;
}

.step-label.active {
  color: #ff6b81;
}

.step-label.current {
  color: #ff6b81;
  font-weight: bold;
}

.step-line {
  position: absolute;
  top: 24rpx;
  left: calc(50% + 24rpx);
  right: calc(-50% + 24rpx);
  height: 4rpx;
  background-color: #eee;
}

.step-line.active {
  background-color: #ff6b81;
}
</style>
