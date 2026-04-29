<template>
  <view class="empty-state">
    <text class="empty-icon">{{ icon }}</text>
    <text class="empty-text">{{ text }}</text>
    <view
      v-if="$slots.action"
      class="empty-action"
    >
      <slot name="action" />
    </view>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  icon?: string
  text: string
}>()
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 60rpx;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: 24rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
  text-align: center;
}

.empty-action {
  margin-top: 30rpx;
}
</style>
