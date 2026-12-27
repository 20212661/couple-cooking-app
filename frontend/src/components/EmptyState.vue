<template>
  <view class="empty-state">
    <text>{{ text }}</text>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  text: string
}>()
</script>

<style scoped>
.empty-state {
  padding: 120rpx 40rpx;
  font-size: 28rpx;
  line-height: 1.6;
  text-align: center;
  color: var(--ink-3);
}
</style>
