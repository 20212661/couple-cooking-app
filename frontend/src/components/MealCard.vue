<template>
  <view
    class="meal-card"
    @tap="emit('select', order.orderId)"
  >
    <view class="meal-main">
      <view class="meal-info">
        <text class="meal-headline">{{ headline }}</text>
        <text class="meal-dishes">{{ dishSummary(order.items) }}</text>
      </view>
      <view class="meal-link">
        <text>{{ task ? `${task.label} ${task.done}/${task.total}` : roleLabel }} ›</text>
      </view>
    </view>
    <view class="meal-progress">
      <OrderStatusBar :status="order.status" />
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
  if (props.order.status === 'waiting_shopping') return { label: '买菜', ...shoppingProgress(props.order) }
  if (props.order.status === 'cooking') return { label: '做饭', ...cookingProgress(props.order) }
  return null
})
</script>

<style scoped>
.meal-card {
  /* 正在进行的这一餐用深色，和其他内容区分开；里面的组件跟着换成浅色文字 */
  --ink: #ffffff;
  --ink-2: rgba(255, 255, 255, 0.78);
  --ink-3: rgba(255, 255, 255, 0.62);
  --line: rgba(255, 255, 255, 0.2);

  padding: 32rpx;
  background-color: #191917;
  border-radius: var(--radius);
}

.meal-main {
  display: flex;
  align-items: center;
  gap: 24rpx;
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
  font-size: 32rpx;
  font-weight: 600;
  color: var(--ink);
}

.meal-dishes {
  margin-top: 6rpx;
  font-size: 24rpx;
  color: var(--ink-3);
}

.meal-link {
  flex-shrink: 0;
  font-size: 24rpx;
  color: var(--primary);
}

.meal-progress {
  margin-top: 28rpx;
}
</style>
