<script setup lang="ts">
import { ref } from 'vue'
import { useUserStore } from '../../stores/user'

const userStore = useUserStore()
const loading = ref(false)
const devCode = ref('')
const errorMsg = ref('')
// 开发登录只在 dev 构建中显示，正式包里没有这个入口
const isDev = import.meta.env.DEV

async function handleWechatLogin() {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await new Promise<string>((resolve, reject) => {
      uni.login({
        provider: 'weixin',
        success: (loginRes) => resolve(loginRes.code),
        fail: (err) => reject(new Error(err.errMsg || '微信登录失败')),
      })
    })
    await userStore.login(res)
    navigateAfterLogin()
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '登录失败'
  } finally {
    loading.value = false
  }
}

async function handleDevLogin() {
  if (!devCode.value.trim()) {
    errorMsg.value = '请输入开发码'
    return
  }
  loading.value = true
  errorMsg.value = ''
  try {
    await userStore.login(devCode.value.trim())
    navigateAfterLogin()
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '登录失败'
  } finally {
    loading.value = false
  }
}

function navigateAfterLogin() {
  const path = userStore.getRedirectPath()
  uni.reLaunch({ url: path })
}
</script>

<template>
  <view class="login-page">
    <view class="login-header">
      <text class="app-title">情侣做饭</text>
      <text class="app-subtitle">一起做饭，一起幸福</text>
    </view>

    <view class="login-actions">
      <button
        class="btn-wechat"
        :loading="loading"
        :disabled="loading"
        @tap="handleWechatLogin"
      >
        微信一键登录
      </button>

      <view
        v-if="isDev"
        class="dev-section"
      >
        <text class="dev-label">开发模式</text>
        <view class="dev-input-row">
          <input
            v-model="devCode"
            class="dev-input"
            type="text"
            placeholder="输入任意 code"
            :disabled="loading"
          >
          <button
            class="btn-dev"
            :disabled="loading || !devCode.trim()"
            @tap="handleDevLogin"
          >
            登录
          </button>
        </view>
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
.login-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 60rpx 40rpx;
  background: linear-gradient(180deg, #fff5f5 0%, #ffffff 100%);
}

.login-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 120rpx;
}

.app-title {
  font-size: 64rpx;
  font-weight: bold;
  color: #ff6b81;
  margin-bottom: 16rpx;
}

.app-subtitle {
  font-size: 28rpx;
  color: #999;
}

.login-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.btn-wechat {
  width: 580rpx;
  height: 88rpx;
  line-height: 88rpx;
  background-color: #07c160;
  color: #ffffff;
  font-size: 32rpx;
  border-radius: 44rpx;
  border: none;
  text-align: center;
}

.btn-wechat[disabled] {
  background-color: #9ed8b3;
  color: #ffffff;
}

.dev-section {
  margin-top: 80rpx;
  width: 580rpx;
}

.dev-label {
  font-size: 24rpx;
  color: #ccc;
  margin-bottom: 16rpx;
  display: block;
  text-align: center;
}

.dev-input-row {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.dev-input {
  flex: 1;
  height: 72rpx;
  padding: 0 24rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 12rpx;
  font-size: 28rpx;
  background-color: #fff;
}

.btn-dev {
  margin-left: 16rpx;
  width: 140rpx;
  height: 72rpx;
  line-height: 72rpx;
  font-size: 28rpx;
  background-color: #ff6b81;
  color: #fff;
  border-radius: 12rpx;
  border: none;
  text-align: center;
  padding: 0;
}

.btn-dev[disabled] {
  background-color: #ffb3c1;
  color: #fff;
}

.error-msg {
  margin-top: 32rpx;
  font-size: 26rpx;
  color: #ff4757;
  text-align: center;
}
</style>
