<template>
  <view class="ui-page with-bar">
    <view
      v-if="!dish"
      class="ui-state"
    >
      <text>{{ loading ? '加载中...' : '菜品不存在或加载失败' }}</text>
    </view>

    <template v-else>
      <image
        v-if="dish.imageUrl"
        class="photo"
        :src="resolveImageUrl(dish.imageUrl)"
        mode="aspectFill"
      />
      <text class="ui-h1">{{ dish.name }}</text>
      <text class="dish-meta">{{ dish.category }} · {{ dishMeta(dish) }}</text>
      <text
        v-if="dish.description"
        class="description"
      >
        {{ dish.description }}
      </text>

      <view
        v-if="dish.ingredients.length"
        class="ui-section"
      >
        <view class="section-header">
          <text class="ui-h2">食材</text>
          <text class="ui-hint">{{ dish.ingredients.length }} 样</text>
        </view>
        <view class="ui-card ingredients">
          <view
            v-for="(item, index) in dish.ingredients"
            :key="index"
            class="ingredient-row"
          >
            <text>{{ item.name }}</text>
            <text class="ingredient-amount">{{ item.amount }}</text>
          </view>
        </view>
      </view>

      <view
        v-if="dish.steps.length"
        class="ui-section"
      >
        <view class="section-header">
          <text class="ui-h2">做法</text>
          <text class="ui-hint">{{ dish.steps.length }} 步</text>
        </view>
        <view
          v-for="step in dish.steps"
          :key="step.stepId"
          class="step-item"
        >
          <text class="step-number">{{ step.stepNumber }}</text>
          <view class="step-content">
            <text class="step-desc">{{ step.description }}</text>
            <text
              v-if="step.durationMinutes"
              class="ui-hint"
            >
              约 {{ step.durationMinutes }} 分钟
            </text>
          </view>
        </view>
      </view>

      <view class="manage-links">
        <text
          class="manage-link"
          @tap="goEdit"
        >
          编辑这道菜
        </text>
        <text
          class="manage-link"
          @tap="handleDelete"
        >
          删除
        </text>
      </view>

      <view class="ui-bar">
        <QuantityStepper
          :value="quantity"
          @decrease="decreaseQuantity"
          @increase="increaseQuantity"
        />
        <view
          class="ui-btn primary grow add-btn"
          :class="{ disabled: adding }"
          @tap="addToOrder"
        >
          <text>{{ adding ? '加入中...' : '加入本餐' }}</text>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { deleteDish, getDishDetail } from '../../api/dish'
import type { DishDetail } from '../../api/dish'
import { resolveImageUrl } from '../../api/request'
import { getCurrentOrder, createOrder, updateOrderItems } from '../../api/order'
import QuantityStepper from '../../components/QuantityStepper.vue'
import { useUserStore } from '../../stores/user'
import { dishMeta } from '../../utils/dish'

const userStore = useUserStore()

const dish = ref<DishDetail | null>(null)
const loading = ref(true)
const quantity = ref(1)
const adding = ref(false)
const dishId = ref(0)

async function fetchDish(id: number) {
  loading.value = !dish.value
  try {
    const res = await getDishDetail(id)
    if (res.success && res.data) {
      dish.value = res.data
    }
  } catch {
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

function increaseQuantity() {
  if (quantity.value < 10) {
    quantity.value++
  }
}

function decreaseQuantity() {
  if (quantity.value > 1) {
    quantity.value--
  }
}

async function addToOrder() {
  if (adding.value || !dish.value) return
  adding.value = true

  try {
    const newItem = { dish_id: dishId.value, quantity: quantity.value }
    const currentRes = await getCurrentOrder()
    const current = currentRes.data

    let updateRes
    if (current?.status === 'draft') {
      // 已有草稿：合并进去，同一道菜累加数量
      const items = current.items.map(item => ({
        dish_id: item.dishId,
        quantity: item.quantity,
        notes: item.notes,
      }))
      const existing = items.find(i => i.dish_id === newItem.dish_id)
      if (existing) {
        existing.quantity += newItem.quantity
      } else {
        items.push({ ...newItem, notes: '' })
      }
      updateRes = await updateOrderItems(current.orderId, items)
    } else {
      // 没有草稿：带着这道菜创建订单；若有进行中的订单，服务端会返回提示
      updateRes = await createOrder({
        role_mode: userStore.partner ? 'self_order_partner_cook' : 'self_order_self_cook',
        items: [newItem],
      })
    }

    if (updateRes.success) {
      uni.showToast({ title: '已加入本餐', icon: 'success' })
      setTimeout(() => {
        uni.navigateBack()
      }, 1000)
    } else {
      uni.showToast({ title: updateRes.message || '加入失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '操作失败', icon: 'none' })
  } finally {
    adding.value = false
  }
}

onLoad((options) => {
  const id = Number(options?.id)
  if (!id) {
    loading.value = false
    return
  }
  dishId.value = id
})

// 编辑后返回时也要刷新
onShow(() => {
  if (dishId.value) fetchDish(dishId.value)
})

function goEdit() {
  uni.navigateTo({ url: `/pages/dish/edit?id=${dishId.value}` })
}

function handleDelete() {
  uni.showModal({
    title: '删除菜品',
    content: '删除后菜单里不再显示，历史订单不受影响。确定删除吗？',
    confirmText: '删除',
    success(res) {
      if (res.confirm) removeDish()
    },
  })
}

async function removeDish() {
  try {
    const res = await deleteDish(dishId.value)
    if (res.success) {
      uni.navigateBack()
    } else {
      uni.showToast({ title: res.message || '删除失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}
</script>

<style scoped>
.photo {
  display: block;
  width: 100%;
  height: 440rpx;
  margin-bottom: 36rpx;
  border-radius: var(--radius);
}

.dish-meta {
  display: block;
  margin-top: 8rpx;
  font-size: 27rpx;
  color: var(--ink-3);
}

.description {
  display: block;
  margin-top: 20rpx;
  font-size: 30rpx;
  line-height: 1.7;
  color: var(--ink-2);
}

.section-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.ingredients {
  padding: 8rpx 32rpx;
}

.ingredient-row {
  display: flex;
  justify-content: space-between;
  gap: 32rpx;
  padding: 22rpx 0;
  font-size: 30rpx;
  color: var(--ink);
  border-bottom: 1px solid var(--line);
}

.ingredient-row:last-child {
  border-bottom: none;
}

.ingredient-amount {
  color: var(--ink-3);
}

.step-item {
  display: flex;
  gap: 24rpx;
  padding: 20rpx 0;
}

.step-number {
  flex-shrink: 0;
  width: 44rpx;
  font-family: var(--serif);
  font-size: 40rpx;
  font-weight: 600;
  line-height: 50rpx;
  color: var(--accent);
}

.step-content {
  flex: 1;
  min-width: 0;
}

.step-desc {
  display: block;
  font-size: 30rpx;
  line-height: 1.7;
  color: var(--ink);
}

.manage-links {
  display: flex;
  justify-content: center;
  gap: 32rpx;
  padding-top: 40rpx;
}

.manage-link {
  padding: 16rpx;
  font-size: 27rpx;
  color: var(--ink-3);
}
</style>
