<template>
  <scroll-view
    scroll-x
    class="category-tabs"
  >
    <view
      v-for="cat in CATEGORY_TABS"
      :key="cat"
      class="tab-item"
      :class="{ active: active === cat }"
      @tap="emit('select', cat)"
    >
      <text>{{ cat }}</text>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
import { CATEGORY_TABS } from '../utils/dish'

defineProps<{
  active: string
}>()

const emit = defineEmits<{
  select: [category: string]
}>()
</script>

<style scoped>
.category-tabs {
  white-space: nowrap;
}

.tab-item {
  display: inline-block;
  padding: 14rpx 30rpx;
  margin-right: 12rpx;
  font-size: 26rpx;
  color: var(--ink-2);
  border: 1px solid var(--line);
  border-radius: 36rpx;
}

.tab-item.active {
  color: var(--bg);
  background-color: var(--ink);
  border-color: var(--ink);
}
</style>
