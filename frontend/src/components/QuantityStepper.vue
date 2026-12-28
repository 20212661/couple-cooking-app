<template>
  <view class="quantity">
    <template v-if="value > 0">
      <view
        class="qty-btn minus"
        @tap.stop="emit('decrease')"
      >
        <text>−</text>
      </view>
      <text class="qty-value">{{ value }}</text>
    </template>
    <view
      class="qty-btn plus"
      @tap.stop="emit('increase')"
    >
      <text>+</text>
    </view>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  /** 为 0 时只显示加号 */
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
  flex-shrink: 0;
}

.qty-btn {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  font-size: 34rpx;
  font-weight: 400;
  line-height: 1;
  color: var(--ink);
  border-radius: 50%;
}

.minus {
  border: 3rpx solid var(--control);
}

.plus {
  color: var(--on-primary);
  background-color: var(--primary);
  border: 3rpx solid var(--outline);
}

.qty-value {
  min-width: 56rpx;
  font-size: 28rpx;
  font-weight: 700;
  text-align: center;
  color: var(--ink);
}
</style>
