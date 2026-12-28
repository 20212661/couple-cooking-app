<template>
  <view
    class="dish-card"
    @tap="emit('select')"
  >
    <image
      class="dish-thumb"
      :src="dishImage(dish)"
      mode="aspectFill"
      lazy-load
    />
    <view class="dish-info">
      <view class="dish-top">
        <text class="dish-name">{{ dish.name }}</text>
        <WishButton
          :wished="wished"
          @toggle="emit('wish')"
        />
      </view>
      <text class="dish-desc">{{ dish.description || dish.category }}</text>
      <text
        v-if="partnerWished"
        class="dish-wish"
      >
        TA想吃
      </text>
      <view class="dish-bottom">
        <text class="dish-meta">{{ dish.cookedCount ? `一起吃过 ${dish.cookedCount} 次` : dishMeta(dish) }}</text>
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
import { computed } from 'vue'
import type { DishItem } from '../api/dish'
import QuantityStepper from './QuantityStepper.vue'
import WishButton from './WishButton.vue'
import { useCartStore } from '../stores/cart'
import { dishImage, dishMeta } from '../utils/dish'

const props = defineProps<{
  dish: DishItem
  currentUserId: number
  /** 是否可以加入购物车 */
  pickable: boolean
}>()

// 不能命名为 tap：小程序中会与冒泡的原生 tap 事件重复触发
const emit = defineEmits<{
  select: []
  wish: []
}>()

const cart = useCartStore()

const wished = computed(() => !!props.dish.wishedBy?.includes(props.currentUserId))
const partnerWished = computed(() => !!props.dish.wishedBy?.some((id) => id !== props.currentUserId))
</script>

<style scoped>
.dish-card {
  display: flex;
  gap: 24rpx;
  padding: 20rpx 0;
}

.dish-thumb {
  flex-shrink: 0;
  width: 200rpx;
  height: 200rpx;
  background-color: var(--fill);
  border-radius: var(--radius);
}

.dish-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.dish-top {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.dish-name,
.dish-desc {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dish-name {
  flex: 1;
  min-width: 0;
  font-size: 31rpx;
  font-weight: 600;
  line-height: 1.4;
  color: var(--ink);
}

.dish-desc {
  margin-top: 6rpx;
  font-size: 23rpx;
  color: var(--ink-3);
}

.dish-wish {
  align-self: flex-start;
  padding: 0 12rpx;
  margin-top: 10rpx;
  font-size: 20rpx;
  line-height: 34rpx;
  color: var(--on-primary);
  background-color: var(--primary);
  border-radius: 6rpx;
}

.dish-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 56rpx;
  margin-top: auto;
}

.dish-meta {
  font-size: 22rpx;
  color: var(--ink-3);
}
</style>
