<template>
  <view class="login-page">
    <image
      class="cover"
      src="/static/login.jpg"
      mode="aspectFill"
    />
    <view class="login-body">
      <view class="login-header">
        <text class="app-title">情侣做饭</text>
        <text class="app-subtitle">想吃什么一起点，买菜做饭一起干</text>
      </view>

      <button
        class="ui-btn primary btn-wechat"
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
        <text class="ui-hint">开发模式</text>
        <view class="dev-input-row">
          <input
            v-model="devCode"
            class="ui-input dev-input"
            type="text"
            placeholder="输入任意 code"
            :disabled="loading"
          >
          <button
            class="ui-btn btn-dev"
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

<style scoped>
.login-page {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 100vh;
  overflow: hidden;
  background-color: #191917;
}

.cover {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.login-body {
  position: relative;
  padding: 360rpx 56rpx calc(88rpx + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, rgba(20, 18, 14, 0) 0, rgba(20, 18, 14, 0.86) 62%, rgba(20, 18, 14, 0.94) 100%);
}

.login-header {
  margin-bottom: 56rpx;
}

.app-title {
  display: block;
  font-size: 76rpx;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: 6rpx;
  color: #ffffff;
}

.app-subtitle {
  display: block;
  margin-top: 16rpx;
  font-size: 28rpx;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.78);
}

.login-body .btn-wechat {
  width: 100%;
  color: var(--on-primary);
  background: var(--primary);
}

.dev-section {
  margin-top: 48rpx;
}

.dev-section .ui-hint {
  color: rgba(255, 255, 255, 0.6);
}

.dev-input-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 12rpx;
}

.dev-input {
  flex: 1;
}

.btn-dev {
  flex-shrink: 0;
  width: 150rpx;
  height: 88rpx;
  padding: 0;
}

.error-msg {
  display: block;
  margin-top: 28rpx;
  font-size: 26rpx;
  color: #ffb4a8;
}
</style>
