<template>
  <view
    class="ui-page"
    :style="{ paddingTop: statusBarHeight + 'px' }"
  >
    <view class="top">
      <view
        class="person user-card"
        @tap="goProfile"
      >
        <UserAvatar
          :url="userStore.profile?.avatarUrl ?? ''"
          :name="userStore.profile?.nickname ?? ''"
        />
        <text class="person-name">{{ userStore.myName }}</text>
        <text class="person-hint">{{ hasOwnName ? '编辑资料' : '取个名字' }}</text>
      </view>
      <view
        class="person"
        @tap="goCouplePage"
      >
        <template v-if="userStore.partner">
          <UserAvatar
            :url="userStore.partner.avatarUrl"
            :name="userStore.partner.nickname"
            tone="partner"
          />
          <text class="person-name">{{ userStore.partnerName }}</text>
          <text class="person-hint">已绑定</text>
        </template>
        <template v-else>
          <view class="vacant">
            <text>+</text>
          </view>
          <text class="person-name">另一半</text>
          <text class="person-hint">邀请TA加入</text>
        </template>
      </view>
    </view>

    <!-- 在一起的天数，点一下可以修改日期 -->
    <picker
      v-if="userStore.partner"
      mode="date"
      :value="userStore.togetherSince || todayText"
      start="1950-01-01"
      :end="todayText"
      @change="onPickDate"
    >
      <view class="together">
        <template v-if="userStore.togetherSince">
          <text class="together-label">在一起</text>
          <text class="together-days">{{ daysTogether(userStore.togetherSince) }}</text>
          <text class="together-label">天</text>
        </template>
        <text
          v-else
          class="together-empty"
        >
          你们是哪天在一起的？
        </text>
      </view>
    </picker>

    <view class="stats">
      <view class="stat">
        <text class="stat-value">{{ meals.length }}</text>
        <text class="stat-label">一起吃过几顿</text>
      </view>
      <view class="stat">
        <text class="stat-value">{{ stats.dishes }}</text>
        <text class="stat-label">做过几道菜</text>
      </view>
      <view
        v-if="userStore.partner"
        class="stat"
      >
        <text class="stat-value">{{ stats.cookedByMe }}<text class="stat-versus"> : </text>{{ stats.cookedByPartner }}</text>
        <text class="stat-label">{{ userStore.myName }}下厨 : {{ userStore.partnerName }}下厨</text>
      </view>
    </view>

    <view
      v-if="stats.favorites.length"
      class="ui-card"
    >
      <text class="ui-h2">最常吃</text>
      <view class="favorites">
        <view
          v-for="dish in stats.favorites"
          :key="dish.dishId"
          class="favorite"
        >
          <image
            class="favorite-photo"
            :src="dish.image"
            mode="aspectFill"
          />
          <text class="favorite-name">{{ dish.name }}</text>
          <text class="ui-hint">{{ dish.count }} 次</text>
        </view>
      </view>
    </view>

    <view class="ui-card">
      <text class="ui-h2">吃饭日记</text>
      <text
        v-if="meals.length === 0"
        class="ui-hint diary-empty"
      >
        {{ loading ? '加载中...' : '每吃完一顿，可以各自拍张照、写一句。第一篇等你们来写。' }}
      </text>
      <view
        v-for="meal in meals"
        :key="meal.orderId"
        class="diary"
        @tap="goOrderDetail(meal.orderId)"
      >
        <view class="diary-photos">
          <MealPhotos :images="mealImages(meal)" />
        </view>
        <view class="diary-head">
          <text class="diary-dishes">{{ dishSummary(meal.items) }}</text>
          <text class="ui-hint">{{ formatDay(meal.completedAt || meal.createdAt) }}</text>
        </view>
        <view
          v-for="review in meal.reviews"
          :key="review.userId"
          class="diary-line"
        >
          <text class="diary-who">{{ nameOf(review.userId) }}</text>
          <text class="diary-text">{{ review.content || ratingLabel(review.rating) }}</text>
        </view>
        <text
          v-if="!meal.reviews.some((r) => r.userId === currentUserId)"
          class="diary-write"
        >
          写一句
        </text>
      </view>
    </view>

    <view class="ui-card links">
      <view
        class="link-row"
        @tap="goCouplePage"
      >
        <text>两个人的空间</text>
        <text class="link-arrow">›</text>
      </view>
      <view
        class="link-row"
        @tap="goAddDish"
      >
        <text>添加自己的菜</text>
        <text class="link-arrow">›</text>
      </view>
      <view
        class="link-row"
        @tap="showCredits"
      >
        <text>图片来源</text>
        <text class="link-arrow">›</text>
      </view>
      <view
        class="link-row quiet"
        @tap="handleLogout"
      >
        <text>退出登录</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '../../stores/user'
import { setTogetherSince } from '../../api/couple'
import { getOrderHistory, type OrderHistoryItem } from '../../api/order'
import MealPhotos from '../../components/MealPhotos.vue'
import UserAvatar from '../../components/UserAvatar.vue'
import { useCartStore } from '../../stores/cart'
import { useMealStore } from '../../stores/meal'
import { mealImages, mealStats, ratingLabel } from '../../utils/diary'
import { PHOTO_CREDITS } from '../../utils/dish'
import { statusBarHeight } from '../../utils/layout'
import { isDefaultNickname } from '../../utils/names'
import { dishSummary } from '../../utils/order'
import { daysTogether, formatDay, localDate } from '../../utils/time'

const userStore = useUserStore()

const meals = ref<OrderHistoryItem[]>([])
const loading = ref(false)

const currentUserId = computed(() => userStore.profile?.userId ?? 0)
const hasOwnName = computed(() => !isDefaultNickname(userStore.profile?.nickname))
const stats = computed(() => mealStats(meals.value, currentUserId.value))
const todayText = localDate()

function nameOf(userId: number): string {
  return userId === currentUserId.value ? userStore.myName : userStore.partnerName
}

async function onPickDate(e: { detail: { value: string } }) {
  try {
    const res = await setTogetherSince(e.detail.value)
    if (!res.success || !res.data) throw new Error(res.message)
    userStore.togetherSince = res.data.togetherSince
  } catch {
    uni.showToast({ title: '没有保存成功，再试一次', icon: 'none' })
  }
}

onShow(async () => {
  // 只在首次加载时显示占位，之后静默刷新，避免列表闪烁
  loading.value = meals.value.length === 0
  try {
    await userStore.refreshPartner()
    if (!userStore.isBound()) return
    const res = await getOrderHistory()
    if (res.success && res.data) {
      meals.value = res.data
    }
  } catch {
    uni.showToast({ title: '加载失败', icon: 'none' })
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
.top {
  display: flex;
  padding-top: 72rpx;
}

.person {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}

.person-name {
  max-width: 100%;
  margin-top: 20rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 44rpx;
  color: var(--ink);
}

.person-hint {
  margin-top: 4rpx;
  font-size: 23rpx;
  color: var(--ink-3);
}

.vacant {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 104rpx;
  height: 104rpx;
  font-size: 44rpx;
  font-weight: 300;
  color: var(--ink-3);
  border: 1px solid var(--control);
  border-radius: 50%;
}

.together {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 16rpx;
  padding: 48rpx 0 8rpx;
}

.together-days {
  font-size: 104rpx;
  font-weight: 200;
  line-height: 1.1;
  letter-spacing: -2rpx;
  color: var(--ink);
}

.together-label {
  font-size: 26rpx;
  color: var(--ink-2);
}

.together-empty {
  padding-bottom: 4rpx;
  font-size: 27rpx;
  color: var(--ink);
  border-bottom: 1px solid var(--ink);
}

.stats {
  display: flex;
  padding: 44rpx 0 48rpx;
}

.stat {
  flex: 1;
  min-width: 0;
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 44rpx;
  font-weight: 300;
  color: var(--ink);
}

.stat-versus {
  color: var(--control);
}

.stat-label {
  display: block;
  margin-top: 4rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 22rpx;
  color: var(--ink-3);
}

.favorites {
  display: flex;
  gap: 20rpx;
  margin-top: 24rpx;
}

.favorite {
  /* 固定占三分之一，只有一两道时也不会撑大 */
  width: calc((100% - 40rpx) / 3);
}

.favorite-photo {
  display: block;
  width: 100%;
  height: 208rpx;
  border-radius: var(--radius);
}

.favorite-name {
  display: block;
  margin-top: 14rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 26rpx;
  font-weight: 500;
  color: var(--ink);
}

.diary-empty {
  margin-top: 10rpx;
}

.diary {
  padding-top: 28rpx;
  margin-bottom: 32rpx;
}

.diary-photos {
  height: 420rpx;
}

.diary-head {
  display: flex;
  align-items: baseline;
  gap: 24rpx;
  margin-top: 22rpx;
}

.diary-head .ui-hint {
  flex-shrink: 0;
}

.diary-dishes {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 30rpx;
  font-weight: 600;
  color: var(--ink);
}

.diary-line {
  display: flex;
  gap: 20rpx;
  margin-top: 10rpx;
  font-size: 26rpx;
  line-height: 1.6;
}

.diary-who {
  flex-shrink: 0;
  color: var(--ink-3);
}

.diary-text {
  flex: 1;
  min-width: 0;
  color: var(--ink);
}

.diary-write {
  display: inline-block;
  margin-top: 14rpx;
  font-size: 25rpx;
  color: var(--ink);
  border-bottom: 1px solid var(--ink);
}

.links {
  padding: 16rpx 0;
}

.link-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 96rpx;
  font-size: 28rpx;
  color: var(--ink);
}

.link-row.quiet {
  color: var(--ink-3);
}

.link-arrow {
  font-size: 32rpx;
  color: var(--control);
}
</style>
