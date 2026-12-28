<template>
  <view
    class="ui-card history-card"
    @tap="emit('select', order.orderId)"
  >
    <view class="history-photos">
      <MealPhotos :images="photos" />
    </view>
    <view class="history-body">
      <view class="history-info">
        <text class="history-dishes">{{ dishSummary(order.items) }}</text>
        <text class="history-date">{{ formatDay(order.completedAt || order.createdAt) }} · {{ roleLabel }}</text>
      </view>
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
import MealPhotos from './MealPhotos.vue'
import { roleLabelForUser } from '../utils/role'
import { dishImage } from '../utils/dish'
import { dishSummary } from '../utils/order'
import { reorder } from '../utils/reorder'
import { formatDay } from '../utils/time'

const props = defineProps<{
  order: OrderHistoryItem
  currentUserId: number
}>()

const emit = defineEmits<{
  select: [orderId: number]
}>()

const photos = computed(() => props.order.items.map((item) => dishImage(item.dish)))
const roleLabel = computed(() => roleLabelForUser(props.order, props.currentUserId))
</script>

<style scoped>
.history-photos {
  height: 300rpx;
}

.history-body {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-top: 20rpx;
}

.history-info {
  flex: 1;
  min-width: 0;
}

.history-dishes,
.history-date {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.history-dishes {
  font-size: 29rpx;
  font-weight: 700;
  color: var(--ink);
}

.history-date {
  margin-top: 6rpx;
  font-size: 23rpx;
  color: var(--ink-3);
}

.history-again {
  flex-shrink: 0;
  padding: 0 24rpx;
  font-size: 24rpx;
  line-height: 56rpx;
  font-weight: 600;
  color: var(--on-primary);
  border: 3rpx solid var(--outline);
  border-radius: 29rpx;
}
</style>
