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
    <text class="today-reason">{{ current.reason }}</text>
    <text
      v-if="suggestions.length > 1"
      class="today-next"
      @tap.stop="index += 1"
    >
      换一个
    </text>
    <view class="today-info">
      <view class="today-text">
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
  position: relative;
}

.today-photo {
  display: block;
  width: 100%;
  height: 400rpx;
  background-color: var(--fill);
  border-radius: 32rpx;
}

/* 贴在照片左上角的小标签 */
.today-reason {
  position: absolute;
  top: 20rpx;
  left: 20rpx;
  padding: 0 20rpx;
  font-size: 23rpx;
  font-weight: 700;
  line-height: 46rpx;
  color: #ffffff;
  background-color: var(--love);
  border: 3rpx solid #ffffff;
  border-radius: 26rpx 26rpx 26rpx 6rpx;
}

.today-next {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  padding: 0 22rpx;
  font-size: 23rpx;
  font-weight: 600;
  line-height: 52rpx;
  color: var(--on-primary);
  background-color: rgba(255, 255, 255, 0.92);
  border-radius: 26rpx;
}

.today-info {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 18rpx;
}

.today-text {
  flex: 1;
  min-width: 0;
}

.today-name,
.today-desc {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.today-name {
  font-size: 34rpx;
  font-weight: 700;
  line-height: 1.35;
  color: var(--ink);
}

.today-desc {
  margin-top: 2rpx;
  font-size: 23rpx;
  color: var(--ink-3);
}
</style>
