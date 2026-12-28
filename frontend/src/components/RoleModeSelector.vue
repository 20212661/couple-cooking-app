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
  gap: 16rpx;
}

.mode-card {
  box-sizing: border-box;
  width: calc(50% - 8rpx);
  padding: 26rpx 24rpx;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.mode-card.active {
  background-color: var(--ink);
  border-color: var(--ink);
}

.mode-title {
  display: block;
  font-size: 29rpx;
  font-weight: 600;
  color: var(--ink);
}

.mode-card.active .mode-title {
  color: var(--surface);
}

.mode-desc {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  line-height: 1.45;
  color: var(--ink-3);
}

.mode-card.active .mode-desc {
  color: rgba(255, 255, 255, 0.66);
}
</style>
