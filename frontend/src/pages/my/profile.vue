<template>
  <view class="ui-page">
    <view class="avatar-section">
      <!-- 微信不再提供直接获取头像昵称的接口，需要用户主动选择 -->
      <!-- #ifdef MP-WEIXIN -->
      <button
        class="avatar-btn"
        open-type="chooseAvatar"
        @chooseavatar="onChooseAvatar"
      >
        <UserAvatar
          size="large"
          :url="avatarUrl"
          :name="nickname"
        />
      </button>
      <!-- #endif -->
      <!-- #ifndef MP-WEIXIN -->
      <view
        class="avatar-btn"
        @tap="pickAvatar"
      >
        <UserAvatar
          size="large"
          :url="avatarUrl"
          :name="nickname"
        />
      </view>
      <!-- #endif -->
      <text class="ui-hint">{{ uploading ? '上传中...' : '点击更换头像' }}</text>
    </view>

    <text class="label">昵称</text>
    <!-- 微信的昵称键盘选中昵称时不一定触发 input 事件，失焦时再同步一次 -->
    <input
      v-model="nickname"
      class="ui-input input"
      type="nickname"
      maxlength="20"
      placeholder="另一半会看到这个名字"
      @blur="onNicknameBlur"
    >

    <view
      class="ui-btn primary save-btn"
      :class="{ disabled: saving || uploading }"
      @tap="handleSave"
    >
      <text>{{ saving ? '保存中...' : '保存' }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { uploadImage } from '../../api/upload'
// #ifndef MP-WEIXIN
import { chooseImage } from '../../api/upload'
// #endif
import UserAvatar from '../../components/UserAvatar.vue'
import { useUserStore } from '../../stores/user'
import { isDefaultNickname } from '../../utils/names'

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
  // 自动生成的昵称不填进去，让用户直接输入自己的
  const current = userStore.profile?.nickname
  nickname.value = isDefaultNickname(current) ? '' : current ?? ''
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
.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20rpx;
  padding: 40rpx 0 48rpx;
}

.avatar-btn {
  width: 168rpx;
  height: 168rpx;
  padding: 0;
  margin: 0;
  overflow: hidden;
  line-height: 1;
  background: none;
  border-radius: 50%;
}

.avatar-btn::after {
  border: none;
}

.label {
  display: block;
  margin: 0 8rpx 12rpx;
  font-size: 26rpx;
  color: var(--ink-2);
}

.save-btn {
  margin-top: 48rpx;
}

.input {
  background-color: var(--surface);
}
</style>
