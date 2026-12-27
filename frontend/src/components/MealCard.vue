<template>
  <view
    class="meal-card"
    @tap="emit('select', order.orderId)"
  >
    <view class="meal-header">
      <text>{{ roleLabel }}</text>
      <text class="meal-link">查看 ›</text>
    </view>
    <text class="meal-headline">{{ headline }}</text>
    <text class="meal-dishes">{{ dishSummary(order.items) }}</text>
    <view class="meal-progress">
      <OrderStatusBar :status="order.status" />
    </view>
    <view
      v-if="task"
      class="meal-task"
    >
      <text>{{ task.label }}</text>
      <text>{{ task.done }}/{{ task.total }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { OrderDetail } from '../api/order'
import OrderStatusBar from './OrderStatusBar.vue'
import { cookingProgress, dishSummary, orderHeadline, shoppingProgress } from '../utils/order'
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
  if (props.order.status === 'waiting_shopping') return { label: '已买到', ...shoppingProgress(props.order) }
  if (props.order.status === 'cooking') return { label: '已完成步骤', ...cookingProgress(props.order) }
  return null
})
</script>

<style scoped>
.meal-card {
  padding: 32rpx;
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.meal-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 24rpx;
  color: var(--ink-3);
}

.meal-link {
  color: var(--accent);
}

.meal-headline {
  display: block;
  margin-top: 12rpx;
  font-family: var(--serif);
  font-size: 36rpx;
  font-weight: 600;
  line-height: 1.4;
  color: var(--ink);
}

.meal-dishes {
  display: block;
  margin-top: 6rpx;
  font-size: 26rpx;
  line-height: 1.5;
  color: var(--ink-2);
}

.meal-progress {
  margin-top: 28rpx;
}

.meal-task {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding-top: 20rpx;
  margin-top: 20rpx;
  font-size: 26rpx;
  color: var(--ink-2);
  border-top: 1px solid var(--line);
}
</style>
