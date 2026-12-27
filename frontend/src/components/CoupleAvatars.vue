<template>
  <view class="couple-avatars">
    <UserAvatar
      size="small"
      :url="userStore.profile?.avatarUrl ?? ''"
      :name="userStore.profile?.nickname ?? ''"
    />
    <template v-if="userStore.partner">
      <view class="second">
        <UserAvatar
          size="small"
          :url="userStore.partner.avatarUrl"
          :name="userStore.partner.nickname"
          tone="partner"
        />
      </view>
      <image
        class="heart"
        src="/static/icon/heart.png"
        mode="aspectFit"
      />
    </template>
  </view>
</template>

<script setup lang="ts">
import UserAvatar from './UserAvatar.vue'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()
</script>

<style scoped>
.couple-avatars {
  position: relative;
  display: flex;
  flex-shrink: 0;
}

.second {
  margin-left: -8rpx;
}

.heart {
  position: absolute;
  bottom: -8rpx;
  left: 50%;
  width: 40rpx;
  height: 40rpx;
  margin-left: -20rpx;
}
</style>
