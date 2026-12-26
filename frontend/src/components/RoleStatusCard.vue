<template>
  <view class="role-status-card">
    <view class="role-section">
      <text class="role-label">点餐者</text>
      <view class="role-user">
        <image
          v-if="dinerAvatar"
          class="avatar-wrap"
          :src="dinerAvatar"
          mode="aspectFill"
        />
        <view
          v-else
          class="avatar-wrap"
        >
          <text class="avatar-text">{{ dinerInitial }}</text>
        </view>
        <text class="user-name">{{ dinerName }}</text>
      </view>
    </view>
    <view class="role-divider">
      <text class="divider-icon">{{ modeIcon }}</text>
    </view>
    <view class="role-section">
      <text class="role-label">做饭者</text>
      <view class="role-user">
        <image
          v-if="cookAvatar"
          class="avatar-wrap"
          :src="cookAvatar"
          mode="aspectFill"
        />
        <view
          v-else
          class="avatar-wrap cook"
        >
          <text class="avatar-text">{{ cookInitial }}</text>
        </view>
        <text class="user-name">{{ cookName }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { resolveImageUrl } from '../api/request'

const props = defineProps<{
  roleMode: string
  dinerUserId: number | null
  cookUserId: number | null
  currentUserNickname: string
  currentUserId: number
  currentUserAvatar: string
  partnerNickname: string
  partnerUserId: number
  partnerAvatar: string
}>()

const dinerName = computed(() => {
  if (props.dinerUserId === null) return '一起'
  if (props.dinerUserId === props.currentUserId) return props.currentUserNickname
  if (props.dinerUserId === props.partnerUserId) return props.partnerNickname
  return '—'
})

const cookName = computed(() => {
  if (props.cookUserId === null) return '一起'
  if (props.cookUserId === props.currentUserId) return props.currentUserNickname
  if (props.cookUserId === props.partnerUserId) return props.partnerNickname
  return '—'
})

function avatarOf(userId: number | null): string {
  if (userId === null) return ''
  if (userId === props.currentUserId) return resolveImageUrl(props.currentUserAvatar)
  if (userId === props.partnerUserId) return resolveImageUrl(props.partnerAvatar)
  return ''
}

const dinerAvatar = computed(() => avatarOf(props.dinerUserId))
const cookAvatar = computed(() => avatarOf(props.cookUserId))

const dinerInitial = computed(() => {
  const name = dinerName.value
  return name === '一起' ? '🤝' : name.slice(0, 1)
})

const cookInitial = computed(() => {
  const name = cookName.value
  return name === '一起' ? '🤝' : name.slice(0, 1)
})

const modeIcon = computed(() => {
  const map: Record<string, string> = {
    'self_order_partner_cook': '➡️',
    'partner_order_self_cook': '⬅️',
    'together': '🤝',
    'self_order_self_cook': '🔄',
  }
  return map[props.roleMode] ?? '📋'
})
</script>

<style scoped>
.role-status-card {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 30rpx;
  background-color: #fff;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.role-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.role-label {
  font-size: 22rpx;
  color: #999;
}

.role-user {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.avatar-wrap {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-wrap.cook {
  background: linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%);
}

.avatar-text {
  font-size: 32rpx;
  font-weight: bold;
  color: #fff;
}

.user-name {
  font-size: 24rpx;
  color: #333;
  font-weight: 500;
  max-width: 160rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.role-divider {
  display: flex;
  align-items: center;
  justify-content: center;
}

.divider-icon {
  font-size: 36rpx;
}
</style>
