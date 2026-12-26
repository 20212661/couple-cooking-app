<template>
  <view class="page">
    <view class="avatar-section">
      <!-- 微信不再提供直接获取头像昵称的接口，需要用户主动选择 -->
      <!-- #ifdef MP-WEIXIN -->
      <button
        class="avatar-btn"
        open-type="chooseAvatar"
        @chooseavatar="onChooseAvatar"
      >
        <image
          v-if="avatarUrl"
          class="avatar"
          :src="resolveImageUrl(avatarUrl)"
          mode="aspectFill"
        />
        <view
          v-else
          class="avatar avatar-placeholder"
        >
          <text class="avatar-letter">{{ nickname.charAt(0) || '用' }}</text>
        </view>
      </button>
      <!-- #endif -->
      <!-- #ifndef MP-WEIXIN -->
      <view
        class="avatar-btn"
        @tap="pickAvatar"
      >
        <image
          v-if="avatarUrl"
          class="avatar"
          :src="resolveImageUrl(avatarUrl)"
          mode="aspectFill"
        />
        <view
          v-else
          class="avatar avatar-placeholder"
        >
          <text class="avatar-letter">{{ nickname.charAt(0) || '用' }}</text>
        </view>
      </view>
      <!-- #endif -->
      <text class="avatar-hint">{{ uploading ? '上传中...' : '点击更换头像' }}</text>
    </view>

    <view class="card">
      <text class="label">昵称</text>
      <!-- 微信的昵称键盘选中昵称时不一定触发 input 事件，失焦时再同步一次 -->
      <input
        v-model="nickname"
        class="input"
        type="nickname"
        maxlength="20"
        placeholder="另一半会看到这个名字"
        @blur="onNicknameBlur"
      >
    </view>

    <view
      class="save-btn"
      :class="{ disabled: saving || uploading }"
      @tap="handleSave"
    >
      <text class="save-btn-text">{{ saving ? '保存中...' : '保存' }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { resolveImageUrl } from '../../api/request'
import { uploadImage } from '../../api/upload'
// #ifndef MP-WEIXIN
import { chooseImage } from '../../api/upload'
// #endif
import { useUserStore } from '../../stores/user'

const userStore = useUserStore()

const nickname = ref('')
const avatarUrl = ref('')
const uploading = ref(false)
const saving = ref(false)

onLoad(async () => {
  try {
    await userStore.ensureLoaded()
  } catch {
    uni.showToast({ title: '加载失败，请稍后重试', icon: 'none' })
  }
  nickname.value = userStore.profile?.nickname ?? ''
  avatarUrl.value = userStore.profile?.avatarUrl ?? ''
})

async function uploadAvatar(filePath: string) {
  if (uploading.value) return
  uploading.value = true
  try {
    avatarUrl.value = await uploadImage(filePath)
  } catch (err) {
    uni.showToast({ title: err instanceof Error ? err.message : '图片上传失败', icon: 'none' })
  } finally {
    uploading.value = false
  }
}

// #ifdef MP-WEIXIN
function onChooseAvatar(e: { detail: { avatarUrl: string } }) {
  uploadAvatar(e.detail.avatarUrl)
}
// #endif

// #ifndef MP-WEIXIN
async function pickAvatar() {
  const filePath = await chooseImage()
  if (filePath) uploadAvatar(filePath)
}
// #endif

// 模板类型把它当作浏览器的 FocusEvent，实际是 uni 的事件对象，值在 detail.value 中
function onNicknameBlur(e: FocusEvent) {
  const { detail } = e as unknown as { detail?: { value?: string } }
  if (typeof detail?.value === 'string') nickname.value = detail.value
}

async function handleSave() {
  if (saving.value || uploading.value) return
  if (!nickname.value.trim()) {
    uni.showToast({ title: '请填写昵称', icon: 'none' })
    return
  }
  saving.value = true
  try {
    await userStore.saveProfile(nickname.value.trim(), avatarUrl.value)
    uni.navigateBack()
  } catch (err) {
    uni.showToast({ title: err instanceof Error ? err.message : '保存失败', icon: 'none' })
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 60rpx 30rpx;
  background-color: #f5f5f5;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 50rpx;
}

.avatar-btn {
  width: 160rpx;
  height: 160rpx;
  padding: 0;
  margin: 0;
  line-height: 1;
  border-radius: 50%;
  overflow: hidden;
  background: none;
}

.avatar-btn::after {
  border: none;
}

.avatar {
  display: block;
  width: 160rpx;
  height: 160rpx;
}

.avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ff6b81;
}

.avatar-letter {
  font-size: 64rpx;
  font-weight: bold;
  color: #fff;
}

.avatar-hint {
  margin-top: 20rpx;
  font-size: 24rpx;
  color: #999;
}

.card {
  padding: 30rpx;
  background-color: #fff;
  border-radius: 16rpx;
}

.label {
  display: block;
  margin-bottom: 12rpx;
  font-size: 26rpx;
  color: #666;
}

.input {
  height: 76rpx;
  padding: 0 20rpx;
  box-sizing: border-box;
  font-size: 28rpx;
  background-color: #f7f7f7;
  border-radius: 12rpx;
}

.save-btn {
  height: 88rpx;
  margin-top: 50rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ff6b81;
  border-radius: 44rpx;
}

.save-btn.disabled {
  opacity: 0.5;
}

.save-btn-text {
  font-size: 30rpx;
  font-weight: bold;
  color: #fff;
}
</style>
