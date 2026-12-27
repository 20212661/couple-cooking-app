<template>
  <view class="quantity">
    <view
      class="qty-btn"
      @tap.stop="emit('decrease')"
    >
      <text>−</text>
    </view>
    <text class="qty-value">{{ value }}</text>
    <view
      class="qty-btn"
      @tap.stop="emit('increase')"
    >
      <text>+</text>
    </view>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  value: number
}>()

const emit = defineEmits<{
  decrease: []
  increase: []
}>()
</script>

<style scoped>
.quantity {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.qty-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60rpx;
  height: 60rpx;
  font-size: 34rpx;
  color: var(--ink);
  background-color: var(--fill);
  border-radius: 50%;
}

.qty-value {
  min-width: 48rpx;
  font-size: 30rpx;
  font-weight: 500;
  text-align: center;
  color: var(--ink);
}
</style>
