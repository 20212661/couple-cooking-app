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
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.second {
  /* 白边把叠在一起的两个头像分开 */
  margin-left: -14rpx;
  border: 4rpx solid var(--surface);
  border-radius: 50%;
}

</style>
