<template>
  <view class="progress-bar">
    <view
      class="progress-fill"
      :class="{ full: total > 0 && done === total }"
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
  height: 10rpx;
  overflow: hidden;
  background-color: var(--fill);
  border-radius: 5rpx;
}

.progress-fill {
  height: 100%;
  background-color: var(--accent);
  border-radius: 5rpx;
  transition: width 0.3s;
}

.progress-fill.full {
  background-color: var(--done);
}
</style>
