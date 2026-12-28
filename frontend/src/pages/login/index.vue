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
  min-height: 100vh;
  background-color: var(--surface);
}

.cover {
  display: block;
  width: 100%;
  height: 600rpx;
}

.login-body {
  padding: 56rpx 56rpx 80rpx;
}

.login-header {
  margin-bottom: 64rpx;
}

.app-title {
  display: block;
  font-size: 60rpx;
  font-weight: 800;
  line-height: 1.25;
  color: var(--ink);
}

.app-subtitle {
  display: block;
  margin-top: 12rpx;
  font-size: 29rpx;
  line-height: 1.7;
  color: var(--ink-2);
}

.btn-wechat {
  width: 100%;
}

.dev-section {
  margin-top: 72rpx;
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
  height: 84rpx;
  padding: 0;
}

.error-msg {
  margin-top: 32rpx;
  font-size: 26rpx;
  color: var(--danger);
}
</style>
