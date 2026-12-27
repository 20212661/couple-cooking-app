<template>
  <view class="ui-page">
    <!-- 已和另一半绑定 -->
    <template v-if="userStore.partner">
      <view class="header">
        <image
          class="header-icon"
          src="/static/icon/house.png"
          mode="aspectFit"
        />
        <text class="ui-h1">你们的小厨房</text>
        <text class="ui-hint">菜单、订单和做饭进度都由两个人共享。</text>
      </view>
      <view class="ui-card bound-card">
        <UserAvatar
          :url="userStore.partner.avatarUrl"
          :name="userStore.partner.nickname || '另一半'"
          tone="partner"
        />
        <view class="bound-info">
          <text class="partner-name">{{ userStore.partner.nickname || '另一半' }}</text>
          <text class="bound-label">已绑定</text>
        </view>
      </view>
      <button
        class="ui-btn primary btn-home"
        @tap="goToHome"
      >
        进入首页
      </button>
    </template>

    <!-- 还没有绑定 -->
    <template v-else>
      <view class="header">
        <image
          class="header-icon"
          src="/static/icon/house.png"
          mode="aspectFit"
        />
        <text class="ui-h1">和另一半一起用</text>
        <text class="ui-hint">一个人创建，另一个人输入邀请码加入。</text>
      </view>

      <view
        v-if="isWaiting"
        class="ui-card section"
      >
        <text class="ui-hint">你的邀请码</text>
        <text class="code-big">{{ userStore.inviteCode }}</text>
        <text class="ui-hint">把这个邀请码发给另一半，等TA加入</text>
        <button
          class="ui-btn primary section-btn"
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

      <view
        v-else
        class="ui-card section"
      >
        <text class="ui-h2">创建情侣空间</text>
        <text class="ui-hint">创建后获得邀请码，让另一半加入</text>
        <button
          class="ui-btn primary section-btn"
          :loading="loading"
          :disabled="loading"
          @tap="handleCreate"
        >
          创建空间
        </button>
      </view>

      <view class="ui-card section">
        <text class="ui-h2">加入情侣空间</text>
        <text class="ui-hint">
          {{ isWaiting ? '也可以输入对方的邀请码，加入后你创建的空间会停用' : '输入对方的邀请码进行绑定' }}
        </text>
        <input
          v-model="inviteCodeInput"
          class="ui-input code-input"
          type="text"
          maxlength="6"
          placeholder="输入6位邀请码"
          :disabled="loading"
        >
        <button
          class="ui-btn section-btn"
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
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../stores/user'
import { createCoupleSpace, bindCoupleSpace } from '../../api/couple'
import UserAvatar from '../../components/UserAvatar.vue'

const userStore = useUserStore()
const loading = ref(false)
const errorMsg = ref('')
const inviteCodeInput = ref('')

/** 已创建空间，但另一半还没有加入 */
const isWaiting = computed(() => userStore.isBound() && !userStore.partner)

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

<style scoped>
.header {
  margin: 8rpx 0 36rpx;
  text-align: center;
}

.header-icon {
  width: 180rpx;
  height: 180rpx;
}

.header .ui-hint {
  margin-top: 8rpx;
}

.bound-card {
  display: flex;
  align-items: center;
  gap: 28rpx;
}

.bound-info {
  flex: 1;
  min-width: 0;
}

.partner-name {
  display: block;
  font-size: 34rpx;
  font-weight: 500;
  color: var(--ink);
}

.bound-label {
  display: block;
  margin-top: 6rpx;
  font-size: 26rpx;
  color: var(--done);
}

.btn-home {
  width: 100%;
  margin-top: 40rpx;
}

.section {
  margin-bottom: 28rpx;
}

.section-btn {
  width: 100%;
  margin-top: 28rpx;
}

.code-big {
  display: block;
  margin: 8rpx 0;
  font-size: 76rpx;
  font-weight: 600;
  letter-spacing: 12rpx;
  color: var(--accent);
}

.skip-link {
  display: block;
  padding: 28rpx 0 0;
  font-size: 28rpx;
  text-align: center;
  color: var(--ink-2);
}

.code-input {
  width: 100%;
  margin-top: 28rpx;
  font-size: 32rpx;
  letter-spacing: 6rpx;
}

.error-msg {
  display: block;
  font-size: 26rpx;
  text-align: center;
  color: var(--danger);
}
</style>
