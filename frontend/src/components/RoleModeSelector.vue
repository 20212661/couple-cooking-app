<template>
  <view class="mode-grid">
    <view
      v-for="mode in modes"
      :key="mode.value"
      class="mode-card"
      :class="{ active: modelValue === mode.value }"
      @tap="$emit('update:modelValue', mode.value)"
    >
      <text class="mode-title">{{ mode.title }}</text>
      <text class="mode-desc">{{ mode.desc }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ROLE_MODES as modes } from '../utils/role'

defineProps<{
  modelValue: string
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<style scoped>
.mode-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.mode-card {
  box-sizing: border-box;
  width: calc(50% - 10rpx);
  padding: 32rpx 28rpx;
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.mode-card.active {
  background-color: var(--accent-soft);
  border-color: var(--accent);
}

.mode-title {
  display: block;
  font-family: var(--serif);
  font-size: 32rpx;
  font-weight: 600;
  color: var(--ink);
}

.mode-card.active .mode-title {
  color: var(--accent);
}

.mode-desc {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  line-height: 1.5;
  color: var(--ink-3);
}
</style>
