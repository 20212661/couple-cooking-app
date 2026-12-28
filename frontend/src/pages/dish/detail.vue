<template>
  <view class="dish-page">
    <view
      v-if="!dish"
      class="ui-state"
    >
      <text>{{ loading ? '加载中...' : '菜品不存在或加载失败' }}</text>
    </view>

    <template v-else>
      <image
        class="photo"
        :src="dishImage(dish)"
        mode="aspectFill"
      />
      <view class="sheet">
        <text class="ui-h1">{{ dish.name }}</text>
        <view class="tags">
          <text class="tag">{{ dish.category }}</text>
          <text class="tag">{{ dishMeta(dish) }}</text>
        </view>
        <text
          v-if="dish.description"
          class="description"
        >
          {{ dish.description }}
        </text>
        <view
          v-if="meal.canPick"
          class="pick"
        >
          <text class="ui-hint">{{ picked ? '已加入本餐' : '想吃就加进来' }}</text>
          <QuantityStepper
            v-if="picked"
            :value="picked"
            @decrease="cart.remove(dish.dishId)"
            @increase="cart.add(dish)"
          />
          <view
            v-else
            class="add-btn"
            @tap="cart.add(dish)"
          >
            <text>加入本餐</text>
          </view>
        </view>
      </view>

      <view
        v-if="dish.ingredients.length"
        class="ui-card block"
      >
        <view class="block-header">
          <text class="ui-h2">食材</text>
          <text class="ui-hint">{{ dish.ingredients.length }} 样</text>
        </view>
        <view class="ingredients">
          <view
            v-for="(item, index) in dish.ingredients"
            :key="index"
            class="ingredient"
          >
            <text>{{ item.name }}</text>
            <text class="ingredient-amount">{{ item.amount }}</text>
          </view>
        </view>
      </view>

      <view
        v-if="dish.steps.length"
        class="ui-card block"
      >
        <view class="block-header">
          <text class="ui-h2">做法</text>
          <text class="ui-hint">{{ dish.steps.length }} 步</text>
        </view>
        <view
          v-for="step in dish.steps"
          :key="step.stepId"
          class="step-item"
        >
          <view class="step-number">
            <text>{{ step.stepNumber }}</text>
          </view>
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

      <CartBar v-if="meal.loaded" />
    </template>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { deleteDish, getDishDetail } from '../../api/dish'
import type { DishDetail } from '../../api/dish'
import QuantityStepper from '../../components/QuantityStepper.vue'
import CartBar from '../../components/CartBar.vue'
import { useCartStore } from '../../stores/cart'
import { useMealStore } from '../../stores/meal'
import { dishImage, dishMeta } from '../../utils/dish'

const cart = useCartStore()
const meal = useMealStore()

const dish = ref<DishDetail | null>(null)
const loading = ref(true)
const dishId = ref(0)
const picked = computed(() => cart.quantityOf(dishId.value))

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
  meal.refresh().catch(() => {})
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
.dish-page {
  box-sizing: border-box;
  min-height: calc(100vh - var(--window-top) - var(--window-bottom));
  padding-bottom: calc(180rpx + env(safe-area-inset-bottom));
  background-color: var(--bg);
}

.photo {
  display: block;
  width: 100%;
  height: 560rpx;
}

.sheet {
  position: relative;
  padding: 36rpx 32rpx 28rpx;
  margin-top: -44rpx;
  background-color: var(--surface);
  border-radius: 40rpx 40rpx 28rpx 28rpx;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 14rpx;
}

.tag {
  padding: 6rpx 18rpx;
  font-size: 23rpx;
  color: var(--accent);
  background-color: var(--accent-soft);
  border-radius: 12rpx;
}

.description {
  display: block;
  margin-top: 18rpx;
  font-size: 28rpx;
  line-height: 1.6;
  color: var(--ink-2);
}

.pick {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 64rpx;
  padding-top: 20rpx;
  margin-top: 20rpx;
  border-top: 1px solid var(--line);
}

.add-btn {
  padding: 0 34rpx;
  font-size: 27rpx;
  font-weight: 600;
  line-height: 64rpx;
  color: var(--on-primary);
  background: var(--primary);
  border-radius: 32rpx;
}

.block {
  margin: 20rpx 24rpx 0;
}

.block-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 18rpx;
}

.ingredients {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.ingredient {
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  gap: 12rpx;
  width: calc(50% - 8rpx);
  padding: 18rpx 20rpx;
  font-size: 27rpx;
  color: var(--ink);
  background-color: var(--fill);
  border-radius: 18rpx;
}

.ingredient-amount {
  color: var(--ink-3);
}

.step-item {
  display: flex;
  gap: 20rpx;
  padding: 14rpx 0;
}

.step-number {
  flex-shrink: 0;
  width: 44rpx;
  height: 44rpx;
  margin-top: 2rpx;
  font-size: 25rpx;
  font-weight: 700;
  line-height: 44rpx;
  text-align: center;
  color: var(--on-primary);
  background: var(--primary);
  border-radius: 50%;
}

.step-content {
  flex: 1;
  min-width: 0;
}

.step-desc {
  display: block;
  font-size: 29rpx;
  line-height: 1.65;
  color: var(--ink);
}

.manage-links {
  display: flex;
  justify-content: center;
  gap: 32rpx;
  padding: 28rpx 0;
}

.manage-link {
  padding: 12rpx;
  font-size: 26rpx;
  color: var(--ink-3);
}
</style>
