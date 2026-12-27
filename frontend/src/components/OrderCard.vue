<template>
  <view
    class="history-card"
    @tap="emit('select', order.orderId)"
  >
    <view class="history-header">
      <text class="history-role">{{ roleLabel }}</text>
      <text class="history-status">已完成</text>
    </view>
    <view class="history-body">
      <image
        v-for="item in order.items.slice(0, 3)"
        :key="item.itemId"
        class="history-thumb"
        :src="dishImage(item.dish)"
        mode="aspectFill"
      />
      <text class="history-dishes">{{ dishSummary(order.items) }}</text>
    </view>
    <view class="history-footer">
      <text class="history-date">{{ formatDateTime(order.completedAt || order.createdAt) }}</text>
      <view
        class="history-again"
        @tap.stop="reorder(order)"
      >
        <text>再来一单</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { OrderHistoryItem } from '../api/order'
import { roleLabelForUser } from '../utils/role'
import { dishImage } from '../utils/dish'
import { dishSummary } from '../utils/order'
import { reorder } from '../utils/reorder'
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
  padding: 26rpx 28rpx;
  background-color: var(--surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.history-header,
.history-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.history-role {
  font-size: 29rpx;
  font-weight: 700;
  color: var(--ink);
}

.history-status {
  font-size: 24rpx;
  color: var(--done);
}

.history-body {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin: 18rpx 0;
}

.history-thumb {
  flex-shrink: 0;
  width: 100rpx;
  height: 100rpx;
  border-radius: 18rpx;
}

.history-dishes {
  display: -webkit-box;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  margin-left: 6rpx;
  font-size: 26rpx;
  line-height: 1.5;
  color: var(--ink-2);
}

.history-date {
  font-size: 24rpx;
  color: var(--ink-3);
}

.history-again {
  padding: 0 26rpx;
  font-size: 25rpx;
  font-weight: 600;
  line-height: 54rpx;
  color: var(--accent);
  border: 1px solid var(--highlight);
  border-radius: 28rpx;
}
</style>
