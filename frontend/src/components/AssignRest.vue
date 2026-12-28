<template>
  <view class="assign-rest">
    <text
      class="assign-link"
      @tap="emit('assign', 'me')"
    >
      {{ scope }}我来
    </text>
    <text
      class="assign-link partner"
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
  margin: 8rpx 24rpx 0;
  border-top: 1px solid var(--line);
}

.assign-link {
  flex: 1;
  padding: 24rpx 0;
  font-size: 28rpx;
  text-align: center;
  color: var(--accent);
}

.assign-link.partner {
  color: var(--partner);
}
</style>
