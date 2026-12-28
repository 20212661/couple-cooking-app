<template>
  <view class="role-status-card">
    <view
      v-for="person in people"
      :key="person.userId"
      class="person"
    >
      <UserAvatar
        size="small"
        :url="person.avatar"
        :name="person.name"
        :tone="person.userId === currentUserId ? 'me' : 'partner'"
      />
      <view class="person-info">
        <text class="person-duty">{{ person.duty }}</text>
        <text class="person-name">{{ person.name }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import UserAvatar from './UserAvatar.vue'

const props = defineProps<{
  dinerUserId: number | null
  cookUserId: number | null
  currentUserNickname: string
  currentUserId: number
  currentUserAvatar: string
  partnerNickname: string
  partnerUserId: number
  partnerAvatar: string
}>()

function describe(userId: number, duty: string) {
  return userId === props.currentUserId
    ? { userId, duty, name: props.currentUserNickname, avatar: props.currentUserAvatar }
    : { userId, duty, name: props.partnerNickname, avatar: props.partnerAvatar }
}

/** 这一餐谁做什么 */
const people = computed(() => {
  const { dinerUserId, cookUserId } = props
  // 「一起做」时两个 ID 都为 null
  if (dinerUserId === null || cookUserId === null) {
    return [describe(props.currentUserId, '一起做'), describe(props.partnerUserId, '一起做')]
  }
  if (dinerUserId === cookUserId) return [describe(dinerUserId, '自己做自己吃')]
  return [describe(cookUserId, '买菜和做饭'), describe(dinerUserId, '负责吃')]
})
</script>

<style scoped>
.role-status-card {
  display: flex;
  gap: 24rpx;
}

.person {
  display: flex;
  align-items: center;
  flex: 1;
  gap: 18rpx;
  min-width: 0;
}

.person-info {
  flex: 1;
  min-width: 0;
}

.person-duty,
.person-name {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.person-duty {
  font-size: 24rpx;
  color: var(--ink-3);
}

.person-name {
  margin-top: 4rpx;
  font-size: 30rpx;
  font-weight: 500;
  color: var(--ink);
}
</style>
