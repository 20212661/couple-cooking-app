<template>
  <view
    class="dish-card"
    @tap="emit('select')"
  >
    <image
      class="dish-thumb"
      :src="dishImage(dish)"
      mode="aspectFill"
    />
    <view class="dish-info">
      <text class="dish-name">{{ dish.name }}</text>
      <text class="dish-desc">{{ dish.description || dish.category }}</text>
      <text
        v-if="dish.cookedCount"
        class="dish-cooked"
      >
        一起吃过 {{ dish.cookedCount }} 次
      </text>
      <view class="dish-bottom">
        <text class="dish-meta">{{ dishMeta(dish) }}</text>
        <QuantityStepper
          v-if="pickable"
          :value="cart.quantityOf(dish.dishId)"
          @decrease="cart.remove(dish.dishId)"
          @increase="cart.add(dish)"
        />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { DishItem } from '../api/dish'
import QuantityStepper from './QuantityStepper.vue'
import { useCartStore } from '../stores/cart'
import { dishImage, dishMeta } from '../utils/dish'

defineProps<{
  dish: DishItem
  /** 是否可以加入购物车 */
  pickable: boolean
}>()

// 不能命名为 tap：小程序中会与冒泡的原生 tap 事件重复触发
const emit = defineEmits<{
  select: []
}>()

const cart = useCartStore()
</script>

<style scoped>
.dish-card {
  display: flex;
  gap: 20rpx;
  padding: 18rpx 0;
}

.dish-thumb {
  flex-shrink: 0;
  width: 172rpx;
  height: 172rpx;
  border-radius: 24rpx;
}

.dish-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.dish-name,
.dish-desc {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dish-name {
  font-size: 31rpx;
  font-weight: 700;
  line-height: 1.4;
  color: var(--ink);
}

.dish-desc {
  margin-top: 4rpx;
  font-size: 23rpx;
  color: var(--ink-3);
}

.dish-cooked {
  align-self: flex-start;
  padding: 2rpx 12rpx;
  margin-top: 8rpx;
  font-size: 21rpx;
  color: var(--accent);
  background-color: var(--accent-soft);
  border-radius: 8rpx;
}

.dish-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 52rpx;
  margin-top: auto;
}

.dish-meta {
  font-size: 23rpx;
  color: var(--ink-2);
}
</style>
