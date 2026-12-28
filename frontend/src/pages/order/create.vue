<template>
  <view class="ui-page with-bar">
    <view
      v-if="cart.items.length === 0"
      class="empty"
    >
      <EmptyState text="还没有选菜" />
      <view
        class="ui-btn primary"
        @tap="goMenu"
      >
        <text>去选菜</text>
      </view>
    </view>

    <template v-else>
      <!-- 另一半还没加入时只能自己做，不用选 -->
      <view
        v-if="userStore.partner"
        class="ui-card"
      >
        <text class="ui-h2">这顿谁下厨</text>
        <!-- 这一餐已经有人开始选菜，分工沿用原来的 -->
        <text
          v-if="meal.draft"
          class="ui-hint draft-role"
        >
          {{ roleLabelForUser(meal.draft, currentUserId) }}，想换人可以在订单里改
        </text>
        <view
          v-else
          class="picker"
        >
          <CookPicker v-model="roleMode" />
        </view>
      </view>

      <view
        v-if="meal.draft"
        class="ui-card ui-section"
      >
        <text class="ui-h2">这一餐已经有</text>
        <text class="ui-hint">{{ dishSummary(meal.draft.items) }}</text>
      </view>

      <view class="ui-card ui-section">
        <text class="ui-h2">{{ meal.draft ? '再加上' : '已选的菜' }}</text>
        <view
          v-for="item in cart.items"
          :key="item.dish.dishId"
          class="review-item"
        >
          <image
            class="review-thumb"
            :src="dishImage(item.dish)"
            mode="aspectFill"
          />
          <view class="review-info">
            <view class="review-main">
              <text class="review-name">{{ item.dish.name }}</text>
              <QuantityStepper
                :value="item.quantity"
                @decrease="cart.remove(item.dish.dishId)"
                @increase="cart.add(item.dish)"
              />
            </view>
            <input
              v-model="item.notes"
              class="review-notes"
              maxlength="50"
              placeholder="口味备注，比如少放辣"
            >
          </view>
        </view>
      </view>

      <view class="ui-bar">
        <!-- 先不提交，另一半可以接着加菜 -->
        <view
          v-if="userStore.partner && activeMode !== SOLO_MODE"
          class="ui-btn grow"
          :class="{ disabled: submitting }"
          @tap="placeOrder(false)"
        >
          <text>{{ meal.draft ? '先加进去' : '让TA也选选' }}</text>
        </view>
        <view
          class="ui-btn primary grow"
          :class="{ disabled: submitting }"
          @tap="placeOrder(true)"
        >
          <text>{{ submitting ? '提交中...' : cookChoice(activeMode)?.action }}</text>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import CookPicker from '../../components/CookPicker.vue'
import EmptyState from '../../components/EmptyState.vue'
import QuantityStepper from '../../components/QuantityStepper.vue'
import { createOrder, submitOrder, updateOrderItems } from '../../api/order'
import { useCartStore } from '../../stores/cart'
import { useMealStore } from '../../stores/meal'
import { useUserStore } from '../../stores/user'
import { dishImage } from '../../utils/dish'
import { dishSummary } from '../../utils/order'
import {
  SOLO_MODE,
  cookChoice,
  lastCookChoice,
  rememberCookChoice,
  roleLabelForUser,
  roleModeForUser,
} from '../../utils/role'

const userStore = useUserStore()
const cart = useCartStore()
const meal = useMealStore()

const roleMode = ref('')
const submitting = ref(false)

const currentUserId = computed(() => userStore.profile?.userId ?? 0)
/** 这一餐实际的分工：已有草稿时沿用草稿的 */
const activeMode = computed(() => (meal.draft ? roleModeForUser(meal.draft, currentUserId.value) : roleMode.value))

/** 保存已选的菜：另一半已经开始选菜时加进同一餐，否则新建订单 */
async function saveItems() {
  // 对方可能刚刚加了菜或提交了订单，先取最新的
  await meal.refresh()
  const items = cart.items.map(({ dish, quantity, notes }) => ({
    dish_id: dish.dishId,
    quantity,
    notes: notes.trim(),
  }))
  if (!meal.draft) {
    const created = await createOrder({ role_mode: roleMode.value, items })
    if (created.success) rememberCookChoice(currentUserId.value, roleMode.value)
    return created
  }

  const existing = meal.draft.items.map((i) => ({ dish_id: i.dishId, quantity: i.quantity, notes: i.notes }))
  // 同一道菜由服务端合并数量
  return updateOrderItems(meal.draft.orderId, [...existing, ...items])
}

async function placeOrder(submit: boolean) {
  if (submitting.value) return
  submitting.value = true
  try {
    const saved = await saveItems()
    if (!saved.success || !saved.data) {
      // 已有进行中的订单时，服务端会返回它的 ID
      if (saved.data?.orderId) offerExistingOrder(saved.data.orderId)
      else uni.showToast({ title: saved.message || '下单失败', icon: 'none' })
      return
    }
    const { orderId } = saved.data
    if (submit) {
      // 提交失败时菜已经保存，到订单页可以再次提交
      const submitted = await submitOrder(orderId).catch(() => null)
      if (!submitted?.success) uni.showToast({ title: submitted?.message || '提交失败，请重试', icon: 'none' })
    }
    cart.clear()
    uni.redirectTo({ url: `/pages/order/detail?id=${orderId}` })
  } catch {
    uni.showToast({ title: '网络错误，请重试', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

function offerExistingOrder(orderId: number) {
  uni.showModal({
    title: '已有进行中的订单',
    content: '完成或取消它之后才能重新下单，现在去看看吗？',
    confirmText: '去看看',
    success(res) {
      if (res.confirm) uni.redirectTo({ url: `/pages/order/detail?id=${orderId}` })
    },
  })
}

function goMenu() {
  uni.switchTab({ url: '/pages/index/index' })
}

/** 有另一半时默认上次选的，否则自己做自己吃 */
async function applyDefaultMode() {
  const defaultMode = () => (userStore.partner ? lastCookChoice(currentUserId.value) : SOLO_MODE)
  const initial = defaultMode()
  roleMode.value = initial
  if (userStore.partner) return
  // 对方可能刚刚加入，确认后再更新；用户已经自己选过就不动
  try {
    await userStore.refreshPartner()
  } catch {
    return
  }
  if (roleMode.value === initial) roleMode.value = defaultMode()
}

onLoad(() => {
  applyDefaultMode()
})

onShow(() => {
  meal.refresh().catch(() => {})
})
</script>

<style scoped>
.empty {
  padding: 120rpx 80rpx 0;
}

.picker {
  margin-top: 24rpx;
}

.draft-role {
  margin-top: 10rpx;
}

.review-item {
  display: flex;
  gap: 20rpx;
  padding: 18rpx 0;
}

.review-thumb {
  flex-shrink: 0;
  width: 140rpx;
  height: 140rpx;
  border-radius: var(--radius);
}

.review-info {
  flex: 1;
  min-width: 0;
}

.review-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  height: 60rpx;
}

.review-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 30rpx;
  font-weight: 700;
  color: var(--ink);
}

.review-notes {
  box-sizing: border-box;
  height: 60rpx;
  margin-top: 14rpx;
  font-size: 25rpx;
  color: var(--ink);
  border-bottom: 1px solid var(--line);
}
</style>
