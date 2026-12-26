<template>
  <view
    class="history-card"
    @tap="emit('select', order.orderId)"
  >
    <view class="history-header">
      <text class="history-date">{{ formatDateTime(order.completedAt || order.createdAt) }}</text>
      <text class="history-role">{{ roleLabel }}</text>
    </view>
    <view class="history-dishes">
      <text
        v-for="item in order.items"
        :key="item.itemId"
        class="history-dish-tag"
      >
        {{ item.dish.name }} x{{ item.quantity }}
      </text>
      <text
        v-if="order.items.length === 0"
        class="history-dish-tag"
      >
        还没有选菜
      </text>
    </view>
    <text class="history-arrow">></text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { OrderHistoryItem } from '../api/order'
import { roleLabelForUser } from '../utils/role'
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
  background-color: #fff;
  margin-bottom: 16rpx;
  padding: 24rpx 30rpx;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  position: relative;
}

.history-header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.history-date {
  font-size: 26rpx;
  color: #666;
}

.history-role {
  font-size: 22rpx;
  color: #ff6b81;
  background-color: #fff0f3;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}

.history-dishes {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.history-dish-tag {
  font-size: 24rpx;
  color: #555;
  background-color: #f5f5f5;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
}

.history-arrow {
  font-size: 32rpx;
  color: #ccc;
  margin-left: 16rpx;
}
</style>
