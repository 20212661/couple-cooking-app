<template>
  <view class="progress-bar">
    <view
      class="progress-fill"
      :style="{ width: percent + '%' }"
    />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  done: number
  total: number
}>()

const percent = computed(() => (props.total === 0 ? 0 : Math.round((props.done / props.total) * 100)))
</script>

<style scoped>
.progress-bar {
  height: 16rpx;
  overflow: hidden;
  background-color: var(--line);
  border-radius: 8rpx;
}

.progress-fill {
  height: 100%;
  background: var(--primary);
  border-radius: 8rpx;
  transition: width 0.4s ease;
}
</style>
