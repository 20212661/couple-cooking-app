<template>
  <view
    v-if="label"
    class="claim-tag"
    :class="owner"
    @tap.stop="handleTap"
  >
    <text class="claim-text">{{ label }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '../stores/user'

const props = defineProps<{
  assigneeUserId: number | null
  /** 任务已完成或订单已结束，只显示是谁负责，不能再改 */
  locked: boolean
}>()

const emit = defineEmits<{
  /** true 认领，false 取消认领 */
  claim: [claimed: boolean]
}>()

const userStore = useUserStore()

const owner = computed(() => {
  if (props.assigneeUserId === null) return 'nobody'
  return props.assigneeUserId === userStore.profile?.userId ? 'mine' : 'partner'
})

const label = computed(() => {
  if (owner.value === 'mine') return '我来'
  if (owner.value === 'partner') return userStore.partner?.nickname || 'TA'
  // 只有一个人用时不需要分工
  return props.locked || !userStore.partner ? '' : '认领'
})

function handleTap() {
  if (props.locked) return
  if (owner.value === 'partner') {
    uni.showToast({ title: '对方认领的，要由TA自己取消', icon: 'none' })
    return
  }
  emit('claim', owner.value === 'nobody')
}
</script>

<style scoped>
.claim-tag {
  box-sizing: border-box;
  flex-shrink: 0;
  max-width: 180rpx;
  padding: 0 22rpx;
  font-size: 24rpx;
  line-height: 52rpx;
  border: 1px solid transparent;
  border-radius: 28rpx;
}

.claim-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.claim-tag.nobody {
  color: var(--ink-2);
  border-color: var(--control);
}

.claim-tag.mine {
  color: var(--accent);
  /* 所在行有底色时，由外层用 --tag-bg 换一个能看清的颜色 */
  background-color: var(--tag-bg, var(--accent-soft));
}

.claim-tag.partner {
  color: var(--partner);
  background-color: var(--tag-bg, var(--partner-soft));
}
</style>
