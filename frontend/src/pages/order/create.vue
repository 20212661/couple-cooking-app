<template>
  <view class="ui-page with-bar">
    <!-- 第一步：分工 -->
    <template v-if="step === 1">
      <text class="ui-h1">这餐怎么分工</text>
      <text class="ui-hint page-hint">做饭的人也负责买菜，开始做饭前都能再换。</text>
      <RoleModeSelector v-model="roleMode" />
      <view class="ui-bar">
        <view
          class="ui-btn primary grow"
          :class="{ disabled: !roleMode }"
          @tap="goToStep2"
        >
          <text>下一步：选择菜品</text>
        </view>
      </view>
    </template>

    <!-- 第二步：选菜 -->
    <template v-if="step === 2">
      <text class="ui-h1 pick-title">想吃哪几道</text>
      <CategoryTabs
        :active="activeCategory"
        @select="switchCategory"
      />

      <EmptyState
        v-if="loadingDishes || !dishes.length"
        :text="loadingDishes ? '加载菜品中...' : '暂无菜品'"
      />
      <view
        v-for="dish in dishes"
        v-else
        :key="dish.dishId"
        class="dish-item"
      >
        <DishCard :dish="dish">
          <view
            v-if="getSelectedQuantity(dish.dishId) === 0"
            class="add-dish-btn"
            @tap.stop="addDish(dish)"
          >
            <text>加入</text>
          </view>
          <QuantityStepper
            v-else
            :value="getSelectedQuantity(dish.dishId)"
            @decrease="decreaseDish(dish.dishId)"
            @increase="increaseDish(dish.dishId)"
          />
        </DishCard>
      </view>

      <view class="ui-bar">
        <view
          class="ui-btn"
          @tap="step = 1"
        >
          <text>上一步</text>
        </view>
        <view
          class="ui-btn primary grow"
          :class="{ disabled: selectedDishes.length === 0 }"
          @tap="goToStep3"
        >
          <text>{{ selectedDishes.length ? `选好了，共 ${selectedDishes.length} 道` : '还没有选菜' }}</text>
        </view>
      </view>
    </template>

    <!-- 第三步：确认 -->
    <template v-if="step === 3">
      <text class="ui-h1">确认这一餐</text>
      <text class="ui-hint page-hint">{{ currentModeInfo.title }}：{{ currentModeInfo.desc }}</text>

      <view class="ui-card review">
        <view
          v-for="item in selectedDishes"
          :key="item.dishId"
          class="review-item"
        >
          <view class="review-info">
            <text class="review-name">{{ item.name }}</text>
            <text class="ui-hint">{{ dishMeta(item) }}</text>
          </view>
          <QuantityStepper
            :value="item.quantity"
            @decrease="decreaseDish(item.dishId)"
            @increase="increaseDish(item.dishId)"
          />
        </view>
        <text
          v-if="selectedDishes.length === 0"
          class="ui-hint review-item"
        >
          还没有选菜，返回修改吧
        </text>
      </view>

      <view class="ui-bar">
        <view
          class="ui-btn"
          @tap="step = 2"
        >
          <text>返回修改</text>
        </view>
        <view
          class="ui-btn primary grow"
          :class="{ disabled: selectedDishes.length === 0 || submitting }"
          @tap="submitOrder"
        >
          <text>{{ submitting ? '提交中...' : '确认下单' }}</text>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import RoleModeSelector from '../../components/RoleModeSelector.vue'
import CategoryTabs from '../../components/CategoryTabs.vue'
import DishCard from '../../components/DishCard.vue'
import EmptyState from '../../components/EmptyState.vue'
import QuantityStepper from '../../components/QuantityStepper.vue'
import { getDishes } from '../../api/dish'
import type { DishItem } from '../../api/dish'
import { createOrder } from '../../api/order'
import { useUserStore } from '../../stores/user'
import { dishMeta } from '../../utils/dish'
import { ROLE_MODES } from '../../utils/role'

interface SelectedDish {
  dishId: number
  name: string
  difficulty: string
  cookingTime: number
  quantity: number
}

const userStore = useUserStore()

const step = ref(1)
const roleMode = ref('')
const dishes = ref<DishItem[]>([])
const loadingDishes = ref(false)
const submitting = ref(false)
const activeCategory = ref('全部')

const selectedDishes = ref<SelectedDish[]>([])

const currentModeInfo = computed(() => ROLE_MODES.find(m => m.value === roleMode.value) ?? { title: '', desc: '' })

function getSelectedQuantity(dishId: number): number {
  return selectedDishes.value.find(d => d.dishId === dishId)?.quantity ?? 0
}

function addDish(dish: DishItem) {
  selectedDishes.value.push({
    dishId: dish.dishId,
    name: dish.name,
    difficulty: dish.difficulty,
    cookingTime: dish.cookingTime,
    quantity: 1,
  })
}

function increaseDish(dishId: number) {
  const existing = selectedDishes.value.find(d => d.dishId === dishId)
  if (existing) existing.quantity++
}

function decreaseDish(dishId: number) {
  const idx = selectedDishes.value.findIndex(d => d.dishId === dishId)
  if (idx >= 0) {
    if (selectedDishes.value[idx].quantity > 1) {
      selectedDishes.value[idx].quantity--
    } else {
      selectedDishes.value.splice(idx, 1)
    }
  }
}

async function fetchDishes() {
  const category = activeCategory.value
  loadingDishes.value = true
  try {
    const res = await getDishes(category)
    // 快速切换分类时，丢弃先发后到的旧响应
    if (category !== activeCategory.value) return
    if (res.success && res.data) {
      dishes.value = res.data
    }
  } catch {
    uni.showToast({ title: '加载菜品失败', icon: 'none' })
  } finally {
    loadingDishes.value = false
  }
}

function switchCategory(cat: string) {
  activeCategory.value = cat
  fetchDishes()
}

function goToStep2() {
  if (!roleMode.value) return
  step.value = 2
  fetchDishes()
}

function goToStep3() {
  if (selectedDishes.value.length === 0) return
  step.value = 3
}

async function submitOrder() {
  if (submitting.value || selectedDishes.value.length === 0) return
  submitting.value = true

  try {
    const res = await createOrder({
      role_mode: roleMode.value,
      items: selectedDishes.value.map(d => ({ dish_id: d.dishId, quantity: d.quantity })),
    })

    if (res.success && res.data) {
      uni.redirectTo({ url: `/pages/order/detail?id=${res.data.orderId}` })
    } else if (res.data?.orderId) {
      // 已有进行中的订单时，服务端会返回它的 ID
      offerExistingOrder(res.data.orderId)
    } else {
      uni.showToast({ title: res.message || '创建订单失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '操作失败', icon: 'none' })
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

/** 有另一半时默认「我点TA做」 */
async function applyDefaultMode() {
  const defaultMode = () => (userStore.partner ? 'self_order_partner_cook' : 'self_order_self_cook')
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
  // 另一半还没加入时，默认自己做自己吃
  applyDefaultMode()
})
</script>

<style scoped>
.page-hint {
  margin: 8rpx 0 36rpx;
}

.pick-title {
  margin-bottom: 24rpx;
}

.dish-item {
  border-bottom: 1px solid var(--line);
}

.add-dish-btn {
  flex-shrink: 0;
  padding: 14rpx 32rpx;
  font-size: 27rpx;
  color: var(--accent);
  border: 1px solid var(--accent);
  border-radius: 32rpx;
}

.review {
  padding: 8rpx 32rpx;
}

.review-item {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 26rpx 0;
  border-bottom: 1px solid var(--line);
}

.review-item:last-child {
  border-bottom: none;
}

.review-info {
  flex: 1;
  min-width: 0;
}

.review-name {
  display: block;
  font-family: var(--serif);
  font-size: 32rpx;
  font-weight: 600;
  color: var(--ink);
}
</style>
