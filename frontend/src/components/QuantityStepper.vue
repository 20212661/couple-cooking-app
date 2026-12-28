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
  width: 52rpx;
  height: 52rpx;
  font-size: 36rpx;
  font-weight: 600;
  line-height: 1;
  border-radius: 50%;
}

.minus {
  color: var(--ink-2);
  border: 1px solid var(--control);
}

.plus {
  color: var(--on-primary);
  background: var(--primary);
}

.qty-value {
  min-width: 52rpx;
  font-size: 29rpx;
  font-weight: 600;
  text-align: center;
  color: var(--ink);
}
</style>
