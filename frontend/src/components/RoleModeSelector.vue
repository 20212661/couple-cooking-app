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
  gap: 18rpx;
}

.mode-card {
  box-sizing: border-box;
  width: calc(50% - 9rpx);
  padding: 24rpx;
  background-color: var(--fill);
  border: 2px solid transparent;
  border-radius: 24rpx;
}

.mode-card.active {
  background-color: var(--accent-soft);
  border-color: var(--highlight);
}

.mode-title {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
  color: var(--ink);
}

.mode-card.active .mode-title {
  color: var(--accent);
}

.mode-desc {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  line-height: 1.45;
  color: var(--ink-3);
}
</style>
