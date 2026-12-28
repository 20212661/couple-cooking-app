<template>
  <scroll-view
    scroll-x
    :show-scrollbar="false"
    class="sets"
  >
    <view class="sets-row">
      <view
        v-for="set in sets"
        :key="set.title"
        class="set"
      >
        <view class="set-photos">
          <MealPhotos :images="set.dishes.map(dishImage)" />
        </view>
        <text class="set-title">{{ set.title }}</text>
        <text class="set-dishes">{{ set.dishes.map((d) => d.name).join('、') }}</text>
        <view
          class="set-btn"
          @tap="emit('pick', set)"
        >
          <text>就吃这套</text>
        </view>
      </view>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
import MealPhotos from './MealPhotos.vue'
import { dishImage } from '../utils/dish'
import type { MealSet } from '../utils/suggest'

defineProps<{
  sets: MealSet[]
}>()

const emit = defineEmits<{
  pick: [set: MealSet]
}>()
</script>

<style scoped>
.sets {
  width: 100%;
}

.sets-row {
  display: flex;
  gap: 24rpx;
}

.set {
  flex-shrink: 0;
  width: 400rpx;
}

.set-photos {
  height: 240rpx;
}

.set-title,
.set-dishes {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.set-title {
  margin-top: 18rpx;
  font-size: 29rpx;
  font-weight: 700;
  color: var(--ink);
}

.set-dishes {
  margin-top: 4rpx;
  font-size: 23rpx;
  color: var(--ink-3);
}

.set-btn {
  display: inline-block;
  padding: 0 24rpx;
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 54rpx;
  font-weight: 600;
  color: var(--on-primary);
  background-color: var(--primary-soft);
  border-radius: 28rpx;
}
</style>
