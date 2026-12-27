<template>
  <view class="empty-state">
    <image
      class="empty-icon"
      src="/static/icon/plate.png"
      mode="aspectFit"
    />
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
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
  padding: 100rpx 32rpx;
  font-size: 28rpx;
  line-height: 1.6;
  text-align: center;
  color: var(--ink-3);
}

.empty-icon {
  width: 140rpx;
  height: 140rpx;
}
</style>
