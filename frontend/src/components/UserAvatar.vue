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
    <text>{{ name.charAt(0) || '用' }}</text>
  </view>
</template>

<script setup lang="ts">
import { resolveImageUrl } from '../api/request'

withDefaults(defineProps<{
  url: string
  name: string
  size?: 'small' | 'medium' | 'large'
  /** 没有头像时的底色，用来区分两个人 */
  tone?: 'clay' | 'olive'
}>(), { size: 'medium', tone: 'clay' })
</script>

<style scoped>
.user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
  font-family: var(--serif);
  font-weight: 600;
  border-radius: 50%;
}

.clay {
  color: var(--accent);
  background-color: var(--accent-soft);
}

.olive {
  color: var(--done);
  background-color: var(--done-soft);
}

.small {
  width: 72rpx;
  height: 72rpx;
  font-size: 30rpx;
}

.medium {
  width: 104rpx;
  height: 104rpx;
  font-size: 42rpx;
}

.large {
  width: 168rpx;
  height: 168rpx;
  font-size: 64rpx;
}
</style>
