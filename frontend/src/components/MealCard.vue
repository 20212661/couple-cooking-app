<template>
  <view
    class="meal-card"
    @tap="emit('select', order.orderId)"
  >
    <view class="meal-main">
      <image
        class="meal-icon"
        :src="statusIcon(order.status)"
        mode="aspectFit"
      />
      <view class="meal-info">
        <text class="meal-headline">{{ headline }}</text>
        <text class="meal-dishes">{{ dishSummary(order.items) }}</text>
      </view>
      <view class="meal-link">
        <text>{{ task ? `${task.label} ${task.done}/${task.total}` : roleLabel }} ›</text>
      </view>
    </view>
    <view class="meal-progress">
      <OrderStatusBar
        :status="order.status"
        compact
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { OrderDetail } from '../api/order'
import OrderStatusBar from './OrderStatusBar.vue'
import { cookingProgress, dishSummary, orderHeadline, shoppingProgress, statusIcon } from '../utils/order'
import { roleLabelForUser } from '../utils/role'

const props = defineProps<{
  order: OrderDetail
  currentUserId: number
}>()

const emit = defineEmits<{
  select: [orderId: number]
}>()

const roleLabel = computed(() => roleLabelForUser(props.order, props.currentUserId))
const headline = computed(() => orderHeadline(props.order, props.currentUserId))

/** 当前阶段的任务完成了多少 */
const task = computed(() => {
  if (props.order.status === 'waiting_shopping') return { label: '买菜', ...shoppingProgress(props.order) }
  if (props.order.status === 'cooking') return { label: '做饭', ...cookingProgress(props.order) }
  return null
})
</script>

<style scoped>
.meal-card {
  padding: 24rpx 24rpx 20rpx;
  background-color: var(--surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.meal-main {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.meal-icon {
  flex-shrink: 0;
  width: 84rpx;
  height: 84rpx;
}

.meal-info {
  flex: 1;
  min-width: 0;
}

.meal-headline,
.meal-dishes {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meal-headline {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--ink);
}

.meal-dishes {
  margin-top: 4rpx;
  font-size: 24rpx;
  color: var(--ink-3);
}

.meal-link {
  flex-shrink: 0;
  padding: 8rpx 18rpx;
  font-size: 23rpx;
  font-weight: 600;
  color: var(--accent);
  background-color: var(--accent-soft);
  border-radius: 24rpx;
}

.meal-progress {
  margin-top: 20rpx;
}
</style>
