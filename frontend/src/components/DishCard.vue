<template>
  <view
    class="dish-card"
    @tap="$emit('select')"
  >
    <view class="dish-image-wrap">
      <image
        v-if="dish.imageUrl"
        class="dish-image"
        :src="resolveImageUrl(dish.imageUrl)"
        mode="aspectFill"
      />
      <view
        v-else
        class="dish-image-placeholder"
      >
        <text class="placeholder-text">{{ dish.name.slice(0, 1) }}</text>
      </view>
    </view>
    <view class="dish-info">
      <text class="dish-name">{{ dish.name }}</text>
      <view class="dish-meta">
        <view class="meta-item">
          <text class="meta-icon">{{ difficultyIcon }}</text>
          <text class="meta-text">{{ dish.difficulty }}</text>
        </view>
        <view
          v-if="dish.cookingTime"
          class="meta-item"
        >
          <text class="meta-icon">⏱</text>
          <text class="meta-text">{{ dish.cookingTime }}分钟</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { DishItem } from '../api/dish'
import { resolveImageUrl } from '../api/request'

const props = defineProps<{
  dish: DishItem
}>()

// 不能命名为 tap：小程序中会与冒泡的原生 tap 事件重复触发
defineEmits<{
  select: []
}>()

const difficultyIcon = computed(() => {
  const map: Record<string, string> = {
    '简单': '🟢',
    '中等': '🟡',
    '困难': '🔴',
  }
  return map[props.dish.difficulty] ?? '⚪'
})
</script>

<style scoped>
.dish-card {
  width: 100%;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.dish-image-wrap {
  width: 100%;
  height: 240rpx;
}

.dish-image {
  width: 100%;
  height: 100%;
}

.dish-image-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder-text {
  font-size: 72rpx;
  color: #fff;
  font-weight: bold;
  text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.dish-info {
  padding: 20rpx;
}

.dish-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  display: block;
  margin-bottom: 12rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dish-meta {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4rpx;
}

.meta-icon {
  font-size: 20rpx;
}

.meta-text {
  font-size: 22rpx;
  color: #999;
}
</style>
