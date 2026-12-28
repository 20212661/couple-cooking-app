<template>
  <view
    class="meal-card"
    @tap="emit('select', order.orderId)"
  >
    <view class="meal-main">
      <text class="meal-headline">{{ headline }}</text>
      <text
        v-if="task"
        class="meal-count"
      >
        {{ task.done }}/{{ task.total }}
      </text>
      <text class="meal-arrow">›</text>
    </view>
    <view class="meal-sub">
      <text class="meal-role">{{ roleLabel }}</text>
      <text class="meal-dishes">{{ dishSummary(order.items) }}</text>
    </view>
    <view
      v-if="photos && order.items.length"
      class="meal-photos"
    >
      <MealPhotos :images="order.items.map((item) => dishImage(item.dish))" />
    </view>
    <view class="meal-progress">
      <OrderStatusBar :status="order.status" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { OrderDetail } from '../api/order'
import MealPhotos from './MealPhotos.vue'
import OrderStatusBar from './OrderStatusBar.vue'
import { dishImage } from '../utils/dish'
import { cookingProgress, dishSummary, orderHeadline, shoppingProgress } from '../utils/order'
import { roleLabelForUser } from '../utils/role'

const props = defineProps<{
  order: OrderDetail
  currentUserId: number
  /** 是否显示这餐的菜品照片 */
  photos?: boolean
}>()

const emit = defineEmits<{
  select: [orderId: number]
}>()

const roleLabel = computed(() => roleLabelForUser(props.order, props.currentUserId))
const headline = computed(() => orderHeadline(props.order, props.currentUserId))

/** 当前阶段的任务完成了多少 */
const task = computed(() => {
  if (props.order.status === 'waiting_shopping') return shoppingProgress(props.order)
  if (props.order.status === 'cooking') return cookingProgress(props.order)
  return null
})
</script>

<style scoped>
/* 直接排在页面上，不套底色和边框 */
.meal-main {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
}

.meal-headline {
  flex: 1;
  min-width: 0;
  font-size: 46rpx;
  font-weight: 600;
  line-height: 1.3;
  color: var(--ink);
}

.meal-count {
  flex-shrink: 0;
  font-size: 42rpx;
  font-weight: 200;
  line-height: 1;
  color: var(--ink);
}

.meal-arrow {
  flex-shrink: 0;
  font-size: 34rpx;
  line-height: 1;
  color: var(--ink-3);
}

.meal-sub {
  display: flex;
  gap: 16rpx;
  margin-top: 10rpx;
  font-size: 25rpx;
  color: var(--ink-3);
}

.meal-role {
  flex-shrink: 0;
  color: var(--ink);
}

.meal-dishes {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meal-photos {
  height: 380rpx;
  margin-top: 32rpx;
}

.meal-progress {
  margin-top: 30rpx;
}
</style>
