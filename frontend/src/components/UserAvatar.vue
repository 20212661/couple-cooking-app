<template>
  <image
    v-if="url"
    class="user-avatar"
    :class="size"
    :src="resolveImageUrl(url)"
    mode="aspectFill"
  />
  <view
    v-else
    class="user-avatar"
    :class="[size, tone]"
  >
    <text>{{ initial }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { resolveImageUrl } from '../api/request'
import { isDefaultNickname } from '../utils/names'

const props = withDefaults(defineProps<{
  url: string
  name: string
  size?: 'small' | 'medium' | 'large'
  /** 没有头像时的底色，用来区分两个人 */
  tone?: 'me' | 'partner'
}>(), { size: 'medium', tone: 'me' })

const initial = computed(() => {
  if (isDefaultNickname(props.name) || props.name === 'TA') return props.tone === 'me' ? '我' : 'TA'
  return props.name.charAt(0)
})
</script>

<style scoped>
.user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-sizing: border-box;
  overflow: hidden;
  font-weight: 700;
  border-radius: 50%;
}

.me {
  color: var(--on-primary);
  background-color: var(--primary);
}

.partner {
  color: var(--on-love);
  background-color: #ffc9cc;
}

.small {
  width: 64rpx;
  height: 64rpx;
  font-size: 25rpx;
}

.medium {
  width: 104rpx;
  height: 104rpx;
  font-size: 38rpx;
}

.large {
  width: 168rpx;
  height: 168rpx;
  font-size: 56rpx;
}
</style>
