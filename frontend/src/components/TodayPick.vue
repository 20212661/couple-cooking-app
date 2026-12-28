<template>
  <view
    class="today"
    @tap="emit('select', current.dish.dishId)"
  >
    <image
      class="today-photo"
      :src="dishImage(current.dish)"
      mode="aspectFill"
    />
    <view class="today-shade" />
    <text
      v-if="suggestions.length > 1"
      class="today-next"
      @tap.stop="index += 1"
    >
      换一个
    </text>
    <view class="today-info">
      <view class="today-text">
        <text class="today-reason">{{ current.reason }}</text>
        <text class="today-name">{{ current.dish.name }}</text>
        <text class="today-desc">{{ current.dish.description }}</text>
      </view>
      <QuantityStepper
        v-if="pickable"
        class="today-stepper"
        :value="cart.quantityOf(current.dish.dishId)"
        @decrease="cart.remove(current.dish.dishId)"
        @increase="cart.add(current.dish)"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import QuantityStepper from './QuantityStepper.vue'
import { useCartStore } from '../stores/cart'
import { dishImage } from '../utils/dish'
import type { Suggestion } from '../utils/suggest'

const props = defineProps<{
  /** 至少一项 */
  suggestions: Suggestion[]
  pickable: boolean
}>()

const emit = defineEmits<{
  select: [dishId: number]
}>()

const cart = useCartStore()
const index = ref(0)
const current = computed(() => props.suggestions[index.value % props.suggestions.length])
// 最优先的推荐变了（例如另一半刚标了想吃），回到第一个
watch(() => props.suggestions[0].dish.dishId, () => {
  index.value = 0
})
</script>

<style scoped>
.today {
  /* 照片上的文字和按钮统一用浅色 */
  --ink: #ffffff;
  --control: rgba(255, 255, 255, 0.7);

  position: relative;
  height: 600rpx;
  overflow: hidden;
  border-radius: var(--radius);
}

.today-photo {
  display: block;
  width: 100%;
  height: 100%;
}

.today-shade {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 70%;
  background: linear-gradient(180deg, rgba(20, 18, 14, 0) 0, rgba(20, 18, 14, 0.82) 100%);
}

.today-next {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  padding: 0 22rpx;
  font-size: 23rpx;
  line-height: 52rpx;
  color: #ffffff;
  background-color: rgba(20, 18, 14, 0.45);
  border-radius: 26rpx;
}

.today-info {
  position: absolute;
  right: 28rpx;
  bottom: 28rpx;
  left: 28rpx;
  display: flex;
  align-items: flex-end;
  gap: 16rpx;
}

.today-text {
  flex: 1;
  min-width: 0;
}

.today-reason {
  display: inline-block;
  padding: 0 14rpx;
  font-size: 21rpx;
  line-height: 38rpx;
  color: var(--on-primary);
  background-color: var(--primary);
  border-radius: 6rpx;
}

.today-name {
  display: block;
  margin-top: 14rpx;
  font-size: 46rpx;
  font-weight: 600;
  line-height: 1.25;
  color: #ffffff;
}

.today-desc {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-top: 6rpx;
  font-size: 23rpx;
  color: rgba(255, 255, 255, 0.8);
}
</style>
