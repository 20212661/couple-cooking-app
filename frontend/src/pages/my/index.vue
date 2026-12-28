<template>
  <view
    class="ui-page"
    :style="{ paddingTop: statusBarHeight + 'px' }"
  >
    <!-- 在一起的天数，点一下可以修改日期 -->
    <view class="top">
      <picker
        v-if="userStore.partner"
        mode="date"
        :value="userStore.togetherSince || todayText"
        start="1950-01-01"
        :end="todayText"
        @change="onPickDate"
      >
        <view class="together">
          <image
            class="together-heart left"
            src="/static/icon/heart-fill.png"
            mode="aspectFit"
          />
          <template v-if="userStore.togetherSince">
            <text>在一起</text>
            <text class="together-days">{{ daysTogether(userStore.togetherSince) }}</text>
            <text>天</text>
          </template>
          <text v-else>你们是哪天在一起的？</text>
          <image
            class="together-heart right"
            src="/static/icon/heart-fill.png"
            mode="aspectFit"
          />
        </view>
      </picker>
      <text
        v-else
        class="top-title"
      >
        我的
      </text>
    </view>

    <!-- 两个人 -->
    <view class="couple">
      <view class="couple-main">
        <view class="faces">
          <view
            class="face user-card"
            @tap="goProfile"
          >
            <UserAvatar
              :url="userStore.profile?.avatarUrl ?? ''"
              :name="userStore.profile?.nickname ?? ''"
            />
          </view>
          <view
            class="face second"
            @tap="goCouplePage"
          >
            <UserAvatar
              v-if="userStore.partner"
              :url="userStore.partner.avatarUrl"
              :name="userStore.partner.nickname"
              tone="partner"
            />
            <view
              v-else
              class="vacant"
            >
              <text>+</text>
            </view>
          </view>
        </view>
        <view class="couple-info">
          <view class="names">
            <text class="name">{{ userStore.myName }}</text>
            <image
              class="names-heart"
              src="/static/icon/heart-fill.png"
              mode="aspectFit"
            />
            <text class="name">{{ userStore.partner ? userStore.partnerName : '等TA加入' }}</text>
          </view>
          <text
            class="couple-link"
            @tap="hasOwnName ? goCouplePage() : goProfile()"
          >
            {{ hasOwnName ? '情侣空间' : '给自己取个名字' }} ›
          </text>
        </view>
      </view>
      <view class="couple-foot">
        <text class="couple-summary">
          {{ meals.length ? `一起吃过 ${meals.length} 顿，做过 ${stats.dishes} 道菜` : '第一顿饭，等你们来做' }}
        </text>
        <view
          v-if="!userStore.partner"
          class="couple-btn"
          @tap="goCouplePage"
        >
          <text>邀请TA</text>
        </view>
      </view>
    </view>

    <view class="ui-card services">
      <view
        class="service"
        @tap="goProfile"
      >
        <IconBubble
          name="user"
          tint="orange"
          size="large"
        />
        <text>个人资料</text>
      </view>
      <view
        class="service"
        @tap="goCouplePage"
      >
        <IconBubble
          name="home"
          tint="blue"
          size="large"
        />
        <text>情侣空间</text>
      </view>
      <view
        class="service"
        @tap="goOrders"
      >
        <IconBubble
          name="pot"
          tint="pink"
          size="large"
        />
        <text>我们的订单</text>
      </view>
      <view
        class="service"
        @tap="goAddDish"
      >
        <IconBubble
          name="chef"
          tint="green"
          size="large"
        />
        <text>添加菜品</text>
      </view>
    </view>

    <view
      v-if="userStore.partner && meals.length"
      class="ui-card"
    >
      <text class="ui-h2">谁下厨更多</text>
      <view class="versus">
        <text class="versus-name">{{ userStore.myName }}</text>
        <view class="versus-bar">
          <view
            class="versus-side me"
            :style="{ flexGrow: stats.cookedByMe }"
          />
          <view
            class="versus-side partner"
            :style="{ flexGrow: stats.cookedByPartner }"
          />
        </view>
        <text class="versus-name">{{ userStore.partnerName }}</text>
      </view>
      <view class="versus-counts">
        <text>{{ stats.cookedByMe }} 次</text>
        <text>{{ stats.cookedByPartner }} 次</text>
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
          :class="{ partner: review.userId !== currentUserId }"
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
        @tap="showCredits"
      >
        <text>图片来源</text>
        <text class="link-arrow">›</text>
      </view>
      <view
        class="link-row"
        @tap="handleLogout"
      >
        <text>退出登录</text>
        <text class="link-arrow">›</text>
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
import IconBubble from '../../components/IconBubble.vue'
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

function goOrders() {
  uni.switchTab({ url: '/pages/order/index' })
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
  align-items: center;
  justify-content: center;
  height: 96rpx;
}

.top-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--ink);
}

.together {
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 8rpx;
  padding: 0 40rpx;
  font-size: 26rpx;
  font-weight: 600;
  line-height: 60rpx;
  color: #a8691b;
  background-color: var(--surface);
  border: 4rpx solid var(--primary-soft);
  border-radius: 36rpx;
}

.together-days {
  font-size: 38rpx;
  font-weight: 700;
  color: var(--love);
}

.together-heart {
  position: absolute;
  top: 50%;
  width: 26rpx;
  height: 26rpx;
  margin-top: -13rpx;
}

.together-heart.left {
  left: -14rpx;
}

.together-heart.right {
  right: -14rpx;
}

.couple {
  margin: 12rpx 0 24rpx;
  overflow: hidden;
  background-color: var(--primary-soft);
  border-radius: var(--radius-card);
}

.couple-main {
  display: flex;
  align-items: center;
  gap: 28rpx;
  padding: 40rpx 32rpx 36rpx;
}

.faces {
  display: flex;
  flex-shrink: 0;
}

.face {
  padding: 6rpx;
  background-color: var(--surface);
  border: 5rpx solid var(--primary);
  border-radius: 50%;
}

.face.second {
  margin-left: -18rpx;
  border-color: #ffb0b5;
}

.vacant {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 104rpx;
  height: 104rpx;
  font-size: 44rpx;
  color: var(--on-love);
  background-color: var(--love-soft);
  border-radius: 50%;
}

.couple-info {
  flex: 1;
  min-width: 0;
}

.names {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 32rpx;
  font-weight: 700;
  color: var(--ink);
}

.names-heart {
  flex-shrink: 0;
  width: 34rpx;
  height: 34rpx;
}

.couple-link {
  display: inline-block;
  padding: 10rpx 0;
  font-size: 25rpx;
  color: var(--ink-2);
}

.couple-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 76rpx;
  padding: 0 32rpx;
  background-color: var(--primary);
}

.couple-summary {
  font-size: 25rpx;
  font-weight: 600;
  color: var(--on-primary);
}

.couple-btn {
  padding: 0 28rpx;
  margin: 12rpx 0;
  font-size: 25rpx;
  font-weight: 700;
  line-height: 52rpx;
  color: var(--on-primary);
  background-color: var(--primary-soft);
  border: 3rpx solid var(--outline);
  border-radius: 30rpx;
}

.services {
  display: flex;
  padding: 32rpx 12rpx 28rpx;
}

.service {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
  min-width: 0;
  font-size: 25rpx;
  color: var(--ink);
}

.versus {
  display: flex;
  align-items: center;
  gap: 18rpx;
  margin-top: 24rpx;
}

.versus-name {
  max-width: 140rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 26rpx;
  font-weight: 600;
  color: var(--ink);
}

.versus-bar {
  display: flex;
  flex: 1;
  gap: 6rpx;
  height: 24rpx;
  overflow: hidden;
  border-radius: 12rpx;
}

.versus-side {
  flex: 0 1 0;
}

.versus-side.me {
  background-color: var(--primary);
}

.versus-side.partner {
  background-color: #ffb0b5;
}

.versus-counts {
  display: flex;
  justify-content: space-between;
  margin-top: 10rpx;
  font-size: 23rpx;
  color: var(--ink-3);
}

.favorites {
  display: flex;
  gap: 18rpx;
  margin-top: 22rpx;
}

.favorite {
  /* 固定占三分之一，只有一两道时也不会撑大 */
  width: calc((100% - 36rpx) / 3);
}

.favorite-photo {
  display: block;
  width: 100%;
  height: 190rpx;
  border-radius: var(--radius);
}

.favorite-name {
  display: block;
  margin-top: 12rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 26rpx;
  font-weight: 600;
  color: var(--ink);
}

.diary-empty {
  margin-top: 12rpx;
}

.diary {
  padding: 24rpx 0 20rpx;
}

.diary-photos {
  height: 360rpx;
}

.diary-head {
  display: flex;
  align-items: baseline;
  gap: 24rpx;
  margin: 18rpx 0 14rpx;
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
  font-size: 28rpx;
  font-weight: 700;
  color: var(--ink);
}

/* 两个人的话像便签一样，各用自己的颜色 */
.diary-line {
  display: flex;
  gap: 16rpx;
  padding: 14rpx 20rpx;
  margin-top: 10rpx;
  font-size: 25rpx;
  line-height: 1.55;
  background-color: var(--fill);
  border-radius: 20rpx;
}

.diary-line.partner {
  background-color: var(--love-soft);
}

.diary-who {
  flex-shrink: 0;
  font-weight: 600;
  color: var(--on-primary);
}

.diary-line.partner .diary-who {
  color: var(--on-love);
}

.diary-text {
  flex: 1;
  min-width: 0;
  color: var(--ink);
}

.diary-write {
  display: inline-block;
  padding: 0 26rpx;
  margin-top: 14rpx;
  font-size: 24rpx;
  font-weight: 600;
  line-height: 52rpx;
  color: var(--on-primary);
  background-color: var(--primary-soft);
  border-radius: 28rpx;
}

.links {
  padding: 8rpx 30rpx;
}

.link-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 92rpx;
  font-size: 28rpx;
  color: var(--ink);
}

.link-row + .link-row {
  border-top: 1px solid var(--line);
}

.link-arrow {
  font-size: 32rpx;
  color: var(--control);
}
</style>
