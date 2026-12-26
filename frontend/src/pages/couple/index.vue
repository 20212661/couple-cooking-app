<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../stores/user'
import { createCoupleSpace, bindCoupleSpace } from '../../api/couple'
import { resolveImageUrl } from '../../api/request'

const userStore = useUserStore()
const loading = ref(false)
const errorMsg = ref('')
const inviteCodeInput = ref('')

const hasPartner = computed(() => userStore.partner !== null)
/** 已创建空间，但另一半还没有加入 */
const isWaiting = computed(() => userStore.isBound() && !hasPartner.value)

// 复制邀请码发给对方后再切回来，要能看到对方已加入
onShow(async () => {
  try {
    await userStore.ensureLoaded()
  } catch {
    errorMsg.value = '网络异常，请稍后重试'
  }
})

async function handleCreate() {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await createCoupleSpace()
    if (res.success) {
      await userStore.fetchCoupleSpace()
    } else {
      errorMsg.value = res.message || '创建失败'
    }
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '创建失败'
  } finally {
    loading.value = false
  }
}

async function handleBind() {
  const code = inviteCodeInput.value.trim().toUpperCase()
  if (!code) {
    errorMsg.value = '请输入邀请码'
    return
  }
  if (code.length !== 6) {
    errorMsg.value = '邀请码为6位'
    return
  }
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await bindCoupleSpace(code)
    if (res.success) {
      await userStore.fetchCoupleSpace()
      uni.reLaunch({ url: '/pages/index/index' })
    } else {
      errorMsg.value = res.message || '绑定失败'
    }
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '绑定失败'
  } finally {
    loading.value = false
  }
}

function copyCode() {
  uni.setClipboardData({
    data: userStore.inviteCode,
    success: () => {
      uni.showToast({ title: '已复制邀请码', icon: 'success' })
    },
  })
}

function goToHome() {
  uni.reLaunch({ url: '/pages/index/index' })
}
</script>

<template>
  <view class="couple-page">
    <!-- Header -->
    <view class="header">
      <text class="title">情侣绑定</text>
      <text class="subtitle">绑定另一半，开始一起做饭吧</text>
    </view>

    <!-- Already bound state -->
    <view
      v-if="hasPartner"
      class="bound-state"
    >
      <view class="bound-card">
        <text class="bound-label">已绑定</text>
        <view
          v-if="userStore.partner"
          class="partner-info"
        >
          <image
            v-if="userStore.partner.avatarUrl"
            class="partner-avatar"
            :src="resolveImageUrl(userStore.partner.avatarUrl)"
            mode="aspectFill"
          />
          <view
            v-else
            class="partner-avatar-placeholder"
          >
            <text class="avatar-text">{{ userStore.partner.nickname?.charAt(0) || '?' }}</text>
          </view>
          <text class="partner-name">{{ userStore.partner.nickname || '另一半' }}</text>
        </view>
        <view
          v-if="userStore.inviteCode"
          class="code-display"
        >
          <text class="code-label">邀请码</text>
          <text class="code-text">{{ userStore.inviteCode }}</text>
        </view>
      </view>
      <button
        class="btn-home"
        @tap="goToHome"
      >
        进入首页
      </button>
    </view>

    <!-- Unbound state -->
    <view
      v-else
      class="unbound-state"
    >
      <!-- Created code display -->
      <view
        v-if="isWaiting"
        class="code-card"
      >
        <text class="code-card-label">你的邀请码</text>
        <text class="code-big">{{ userStore.inviteCode }}</text>
        <text class="code-hint">把这个邀请码发给另一半，等TA加入</text>
        <button
          class="btn-copy"
          @tap="copyCode"
        >
          复制邀请码
        </button>
        <text
          class="skip-link"
          @tap="goToHome"
        >
          先进入首页看看
        </text>
      </view>

      <!-- Create section (only if no space created yet) -->
      <view
        v-else
        class="section"
      >
        <text class="section-title">创建情侣空间</text>
        <text class="section-desc">创建后获得邀请码，让另一半加入</text>
        <button
          class="btn-primary"
          :loading="loading"
          :disabled="loading"
          @tap="handleCreate"
        >
          创建空间
        </button>
      </view>

      <!-- Bind section -->
      <view class="section">
        <text class="section-title">加入情侣空间</text>
        <text class="section-desc">
          {{ isWaiting ? '也可以输入对方的邀请码，加入后你创建的空间会停用' : '输入对方的邀请码进行绑定' }}
        </text>
        <input
          v-model="inviteCodeInput"
          class="code-input"
          type="text"
          maxlength="6"
          placeholder="输入6位邀请码"
          :disabled="loading"
        >
        <button
          class="btn-primary"
          :loading="loading && !!inviteCodeInput"
          :disabled="loading || !inviteCodeInput.trim()"
          @tap="handleBind"
        >
          绑定
        </button>
      </view>

      <text
        v-if="errorMsg"
        class="error-msg"
      >
        {{ errorMsg }}
      </text>
    </view>
  </view>
</template>

<style scoped>
.couple-page {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  padding: 80rpx 40rpx;
  background: linear-gradient(180deg, #fff5f5 0%, #ffffff 100%);
}

.header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 80rpx;
}

.title {
  font-size: 52rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 12rpx;
}

.subtitle {
  font-size: 28rpx;
  color: #999;
}

/* Bound state */
.bound-state {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.bound-card {
  box-sizing: border-box;
  width: 100%;
  background-color: #fff;
  border-radius: 24rpx;
  padding: 60rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.06);
}

.bound-label {
  font-size: 28rpx;
  color: #07c160;
  margin-bottom: 32rpx;
  background-color: #f0fff4;
  padding: 8rpx 24rpx;
  border-radius: 20rpx;
}

.partner-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 32rpx;
}

.partner-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  margin-bottom: 16rpx;
}

.partner-avatar-placeholder {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  background-color: #ff6b81;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16rpx;
}

.avatar-text {
  font-size: 48rpx;
  color: #fff;
  font-weight: bold;
}

.partner-name {
  font-size: 32rpx;
  color: #333;
  font-weight: 500;
}

.code-display {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.code-label {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 8rpx;
}

.code-text {
  font-size: 32rpx;
  color: #ff6b81;
  letter-spacing: 8rpx;
  font-weight: bold;
}

.btn-home {
  margin-top: 60rpx;
  width: 580rpx;
  height: 88rpx;
  line-height: 88rpx;
  background-color: #ff6b81;
  color: #ffffff;
  font-size: 32rpx;
  border-radius: 44rpx;
  border: none;
  text-align: center;
}

/* Unbound state */
.unbound-state {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* Code card (after creating) */
.code-card {
  box-sizing: border-box;
  width: 100%;
  background-color: #fff;
  border-radius: 24rpx;
  padding: 60rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 48rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.06);
}

.code-card-label {
  font-size: 28rpx;
  color: #999;
  margin-bottom: 24rpx;
}

.code-big {
  font-size: 72rpx;
  font-weight: bold;
  color: #ff6b81;
  letter-spacing: 16rpx;
  margin-bottom: 16rpx;
}

.code-hint {
  font-size: 24rpx;
  color: #bbb;
  margin-bottom: 32rpx;
}

.btn-copy {
  width: 320rpx;
  height: 72rpx;
  line-height: 72rpx;
  font-size: 28rpx;
  background-color: #ff6b81;
  color: #fff;
  border-radius: 36rpx;
  border: none;
  text-align: center;
  padding: 0;
}

.skip-link {
  margin-top: 28rpx;
  font-size: 26rpx;
  color: #999;
}

/* Section */
.section {
  box-sizing: border-box;
  width: 100%;
  background-color: #fff;
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.06);
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
  display: block;
}

.section-desc {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 32rpx;
  display: block;
}

.code-input {
  width: 100%;
  height: 80rpx;
  padding: 0 24rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 12rpx;
  font-size: 32rpx;
  letter-spacing: 8rpx;
  text-align: center;
  margin-bottom: 24rpx;
  background-color: #fafafa;
  box-sizing: border-box;
}

.btn-primary {
  width: 100%;
  height: 80rpx;
  line-height: 80rpx;
  background-color: #ff6b81;
  color: #ffffff;
  font-size: 30rpx;
  border-radius: 40rpx;
  border: none;
  text-align: center;
}

.btn-primary[disabled] {
  background-color: #ffb3c1;
  color: #fff;
}

.error-msg {
  margin-top: 24rpx;
  font-size: 26rpx;
  color: #ff4757;
  text-align: center;
}
</style>
