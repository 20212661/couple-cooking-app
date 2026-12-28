<template>
  <view class="assign-rest">
    <text
      class="assign-link"
      @tap="emit('assign', 'me')"
    >
      {{ scope }}我来
    </text>
    <text
      class="assign-link"
      @tap="emit('assign', 'partner')"
    >
      {{ scope }}交给TA
    </text>
  </view>
</template>

<script setup lang="ts">
import type { Assignee } from '../api/shopping'

defineProps<{
  /** 分的是哪些任务，例如「这道菜」「剩下的」 */
  scope: string
}>()

const emit = defineEmits<{
  assign: [assignee: Assignee]
}>()
</script>

<style scoped>
.assign-rest {
  display: flex;
  gap: 16rpx;
  padding: 20rpx 0;
}

.assign-link {
  flex: 1;
  font-size: 26rpx;
  line-height: 72rpx;
  text-align: center;
  font-weight: 600;
  color: var(--on-primary);
  background-color: var(--fill);
  border-radius: 36rpx;
}
</style>
