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
import type { Assignee } from '../api/shopping'
import { useUserStore } from '../stores/user'

const props = defineProps<{
  assigneeUserId: number | null
  assignedByUserId: number | null
  /** 任务已完成或订单已结束，只显示是谁负责，不能再改 */
  locked: boolean
}>()

const emit = defineEmits<{
  /** null 表示取消分工 */
  assign: [assignee: Assignee | null]
}>()

const userStore = useUserStore()

const owner = computed(() => {
  if (props.assigneeUserId === null) return 'nobody'
  return props.assigneeUserId === userStore.profile?.userId ? 'mine' : 'partner'
})

const assignedByMe = computed(() => props.assignedByUserId === userStore.profile?.userId)

const label = computed(() => {
  if (owner.value === 'mine') return assignedByMe.value ? '我来' : 'TA派给我'
  if (owner.value === 'partner') return userStore.partner?.nickname || 'TA'
  // 只有一个人用时不需要分工
  return props.locked || !userStore.partner ? '' : '认领'
})

/** 点一下直接认领，再点一下才弹出其他选择 */
function handleTap() {
  if (props.locked) return
  if (owner.value === 'nobody') emit('assign', 'me')
  else if (owner.value === 'mine') {
    if (assignedByMe.value) choose([['交给TA', 'partner'], ['取消认领', null]])
    else choose([['退回给TA', 'partner'], ['先放着，谁都可以做', null]])
  } else if (assignedByMe.value) choose([['还是我来', 'me'], ['收回，谁都可以做', null]])
  else uni.showToast({ title: '对方认领的，要由TA自己取消', icon: 'none' })
}

function choose(options: [text: string, assignee: Assignee | null][]) {
  uni.showActionSheet({
    itemList: options.map(([text]) => text),
    success: ({ tapIndex }) => emit('assign', options[tapIndex][1]),
  })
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
