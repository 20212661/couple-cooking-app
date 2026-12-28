<template>
  <view
    class="ui-page"
    :style="{ paddingTop: statusBarHeight + 24 + 'px' }"
  >
    <view
      class="user-card"
      @tap="goProfile"
    >
      <UserAvatar
        :url="userStore.profile?.avatarUrl ?? ''"
        :name="displayName"
      />
      <view class="user-info">
        <text class="nickname">{{ displayName }}</text>
        <text class="ui-hint">{{ coupleStatus }}</text>
      </view>
      <text class="arrow">›</text>
    </view>

    <!-- 两个人的小纪录 -->
    <view
      v-if="userStore.partner"
      class="ui-card couple-card"
    >
      <CoupleAvatars />
      <view class="couple-text">
        <text class="couple-count">一起吃过 {{ historyOrders.length }} 顿饭</text>
        <text class="ui-hint">{{ historyOrders.length ? '下一顿想吃什么？' : '第一顿从今天开始吧' }}</text>
      </view>
    </view>

    <view class="ui-card shortcuts">
      <view
        class="shortcut"
        @tap="goCouplePage"
      >
        <image
          class="shortcut-icon"
          src="/static/icon/users.png"
          mode="aspectFit"
        />
        <text>情侣空间</text>
      </view>
      <view
        class="shortcut"
        @tap="goRandomDish"
      >
        <image
          class="shortcut-icon"
          src="/static/icon/shuffle.png"
          mode="aspectFit"
        />
        <text>随机推荐</text>
      </view>
      <view
        class="shortcut"
        @tap="goAddDish"
      >
        <image
          class="shortcut-icon"
          src="/static/icon/plus.png"
          mode="aspectFit"
        />
        <text>添加菜品</text>
      </view>
    </view>

    <view class="ui-section history">
      <text class="ui-h2">历史订单</text>
      <text
        v-if="historyOrders.length === 0"
        class="ui-hint"
      >
        {{ loading ? '加载中...' : '暂无历史订单' }}
      </text>
      <view
        v-for="order in historyOrders"
        :key="order.orderId"
        class="history-row"
      >
        <OrderCard
          :order="order"
          :current-user-id="userStore.profile?.userId ?? 0"
          @select="goOrderDetail"
        />
      </view>
    </view>

    <text
      class="logout"
      @tap="handleLogout"
    >
      退出登录
    </text>
    <text
      class="credits"
      @tap="showCredits"
    >
      图片来源
    </text>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../stores/user'
import { getOrderHistory, type OrderHistoryItem } from '../../api/order'
import { getRandomDishes } from '../../api/dish'
import CoupleAvatars from '../../components/CoupleAvatars.vue'
import OrderCard from '../../components/OrderCard.vue'
import UserAvatar from '../../components/UserAvatar.vue'
import { useCartStore } from '../../stores/cart'
import { useMealStore } from '../../stores/meal'
import { PHOTO_CREDITS } from '../../utils/dish'
import { statusBarHeight } from '../../utils/layout'

const userStore = useUserStore()

const historyOrders = ref<OrderHistoryItem[]>([])
const loading = ref(false)

const displayName = computed(() => {
  return userStore.profile?.nickname || '未登录'
})

const coupleStatus = computed(() => {
  if (userStore.partner) return `已与 ${userStore.partner.nickname || '另一半'} 绑定`
  if (userStore.isBound()) return '等待另一半加入'
  return '未绑定情侣空间'
})

onShow(async () => {
  // 只在首次加载时显示占位，之后静默刷新，避免列表闪烁
  loading.value = historyOrders.value.length === 0
  try {
    await userStore.refreshPartner()
    if (!userStore.isBound()) return
    const res = await getOrderHistory()
    if (res.success && res.data) {
      historyOrders.value = res.data
    }
  } catch {
    uni.showToast({ title: '加载历史订单失败', icon: 'none' })
  } finally {
    loading.value = false
  }
})

function goProfile() {
  uni.navigateTo({ url: '/pages/my/profile' })
}

function goCouplePage() {
  uni.navigateTo({ url: '/pages/couple/index' })
}

function showCredits() {
  uni.showModal({ title: '图片来源', content: PHOTO_CREDITS, showCancel: false })
}

function goAddDish() {
  uni.navigateTo({ url: '/pages/dish/edit' })
}

async function goRandomDish() {
  try {
    const res = await getRandomDishes(1)
    if (res.success && res.data && res.data.length > 0) {
      const dish = res.data[0]
      uni.navigateTo({ url: `/pages/dish/detail?id=${dish.dishId}` })
    } else {
      uni.showToast({ title: '暂无推荐菜品', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '获取推荐失败', icon: 'none' })
  }
}

function goOrderDetail(orderId: number) {
  uni.navigateTo({ url: `/pages/order/detail?id=${orderId}` })
}

function handleLogout() {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success(res) {
      if (res.confirm) {
        userStore.clear()
        useCartStore().clear()
        useMealStore().clear()
        uni.reLaunch({ url: '/pages/login/index' })
      }
    },
  })
}
</script>

<style scoped>
.user-card {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 0 0 28rpx;
}

.user-info {
  flex: 1;
  min-width: 0;
}

.nickname {
  display: block;
  font-size: 38rpx;
  font-weight: 700;
  color: var(--ink);
}

.arrow {
  font-size: 36rpx;
  color: var(--ink-3);
}

.couple-card {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 20rpx;
}

.couple-text {
  flex: 1;
  min-width: 0;
}

.couple-count {
  font-size: 31rpx;
  font-weight: 700;
  color: var(--ink);
}

.shortcuts {
  display: flex;
}

.shortcut {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  font-size: 25rpx;
  color: var(--ink);
}

.shortcut-icon {
  width: 52rpx;
  height: 52rpx;
}

.history {
  margin-top: 40rpx;
}

.history-row {
  margin-bottom: 20rpx;
}

.logout {
  display: block;
  padding: 40rpx 0 16rpx;
  font-size: 27rpx;
  text-align: center;
  color: var(--ink-3);
}

.credits {
  display: block;
  padding: 12rpx 0;
  font-size: 23rpx;
  text-align: center;
  color: var(--ink-3);
}
</style>
