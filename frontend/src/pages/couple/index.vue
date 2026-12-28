<template>
  <view class="ui-page">
    <!-- 已和另一半绑定 -->
    <template v-if="userStore.partner">
      <view class="header">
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

    <!-- 从邀请卡片进来 -->
    <template v-else-if="invitedCode">
      <view class="header">
        <text class="ui-h1">TA邀请你一起做饭</text>
        <text class="ui-hint">加入后，菜单、订单和做饭进度两个人共享。</text>
      </view>
      <view class="ui-card section">
        <text class="ui-hint">TA的邀请码</text>
        <text class="code-big">{{ invitedCode }}</text>
        <text
          v-if="isWaiting"
          class="ui-hint"
        >
          加入后，你自己创建的空间会停用
        </text>
        <button
          class="ui-btn primary section-btn"
          :loading="loading"
          :disabled="loading"
          @tap="bind(invitedCode)"
        >
          接受邀请
        </button>
        <text
          class="skip-link"
          @tap="ignoreInvite"
        >
          暂不加入
        </text>
      </view>
      <text
        v-if="errorMsg"
        class="error-msg"
      >
        {{ errorMsg }}
      </text>
    </template>

    <!-- 还没有绑定 -->
    <template v-else>
      <view class="header">
        <text class="ui-h1">和另一半一起用</text>
        <text class="ui-hint">一个人创建，另一个人输入邀请码加入。</text>
      </view>

      <view
        v-if="isWaiting"
        class="ui-card section"
      >
        <text class="ui-hint">你的邀请码</text>
        <text class="code-big">{{ userStore.inviteCode }}</text>
        <text class="ui-hint">发给另一半，TA点开就能加入</text>
        <view class="share">
          <ShareButton
            label="微信邀请TA"
            :card="inviteCard(userStore.inviteCode)"
          />
        </view>
        <button
          class="ui-btn copy-btn"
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
import { onLoad, onShareAppMessage, onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../stores/user'
import { createCoupleSpace, bindCoupleSpace } from '../../api/couple'
import ShareButton from '../../components/ShareButton.vue'
import UserAvatar from '../../components/UserAvatar.vue'
import { inviteCard } from '../../utils/share'

const userStore = useUserStore()
const loading = ref(false)
const errorMsg = ref('')
const inviteCodeInput = ref('')

/** 已创建空间，但另一半还没有加入 */
const isWaiting = computed(() => userStore.isBound() && !userStore.partner)

/** 待接受的邀请；点开自己发的卡片时不算 */
const invitedCode = computed(() =>
  userStore.invitedCode === userStore.inviteCode ? '' : userStore.invitedCode)

onLoad((options) => userStore.rememberInvite(options))

onShareAppMessage(() => inviteCard(userStore.inviteCode))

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
  await bind(code)
}

async function bind(code: string) {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await bindCoupleSpace(code)
    if (res.success) {
      userStore.invitedCode = ''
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

function ignoreInvite() {
  userStore.invitedCode = ''
  errorMsg.value = ''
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
  margin: 16rpx 8rpx 36rpx;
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

.share {
  margin-top: 28rpx;
}

.copy-btn {
  width: 100%;
  margin-top: 20rpx;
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
