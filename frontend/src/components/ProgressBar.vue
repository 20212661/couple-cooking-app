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
  height: 6rpx;
  overflow: hidden;
  background-color: var(--line);
  border-radius: 3rpx;
}

.progress-fill {
  height: 100%;
  background: var(--progress, var(--ink));
  border-radius: 3rpx;
  transition: width 0.4s ease;
}
</style>
