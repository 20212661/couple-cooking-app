<template>
  <view
    class="dish-card"
    @tap="$emit('select')"
  >
    <image
      v-if="dish.imageUrl"
      class="dish-thumb"
      :src="resolveImageUrl(dish.imageUrl)"
      mode="aspectFill"
    />
    <view
      v-else
      class="dish-thumb"
    >
      <text>{{ dish.name.slice(0, 1) }}</text>
    </view>
    <view class="dish-info">
      <text class="dish-name">{{ dish.name }}</text>
      <text
        v-if="dish.description"
        class="dish-desc"
      >
        {{ dish.description }}
      </text>
      <text class="dish-meta">{{ dishMeta(dish) }}</text>
    </view>
    <!-- 右侧操作，例如加减份数 -->
    <slot />
  </view>
</template>

<script setup lang="ts">
import type { DishItem } from '../api/dish'
import { resolveImageUrl } from '../api/request'
import { dishMeta } from '../utils/dish'

defineProps<{
  dish: DishItem
}>()

// 不能命名为 tap：小程序中会与冒泡的原生 tap 事件重复触发
defineEmits<{
  select: []
}>()
</script>

<style scoped>
.dish-card {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 28rpx 0;
}

.dish-thumb {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 136rpx;
  height: 136rpx;
  overflow: hidden;
  font-family: var(--serif);
  font-size: 52rpx;
  color: var(--ink-3);
  background-color: var(--fill);
  border-radius: 20rpx;
}

.dish-info {
  flex: 1;
  min-width: 0;
}

.dish-name,
.dish-desc,
.dish-meta {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dish-name {
  font-family: var(--serif);
  font-size: 32rpx;
  font-weight: 600;
  color: var(--ink);
}

.dish-desc {
  margin-top: 6rpx;
  font-size: 25rpx;
  color: var(--ink-2);
}

.dish-meta {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: var(--ink-3);
}
</style>
