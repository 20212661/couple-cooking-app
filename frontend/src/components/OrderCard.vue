<template>
  <view
    class="history-card"
    @tap="emit('select', order.orderId)"
  >
    <view class="history-header">
      <text class="history-date">{{ formatDateTime(order.completedAt || order.createdAt) }}</text>
      <text class="history-role">{{ roleLabel }}</text>
    </view>
    <text class="history-dishes">{{ dishSummary(order.items) }}</text>
    <text class="history-arrow">›</text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { OrderHistoryItem } from '../api/order'
import { roleLabelForUser } from '../utils/role'
import { dishSummary } from '../utils/order'
import { formatDateTime } from '../utils/time'

const props = defineProps<{
  order: OrderHistoryItem
  currentUserId: number
}>()

const emit = defineEmits<{
  select: [orderId: number]
}>()

const roleLabel = computed(() => roleLabelForUser(props.order, props.currentUserId))
</script>

<style scoped>
.history-card {
  position: relative;
  padding: 28rpx 40rpx 28rpx 0;
}

.history-header {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
  font-size: 24rpx;
  color: var(--ink-3);
}

.history-dishes {
  display: block;
  margin-top: 8rpx;
  font-size: 30rpx;
  line-height: 1.5;
  color: var(--ink);
}

.history-arrow {
  position: absolute;
  top: 50%;
  right: 0;
  font-size: 36rpx;
  color: var(--ink-3);
  transform: translateY(-50%);
}
</style>
