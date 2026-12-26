<template>
  <view class="shopping-page">
    <!-- Loading -->
    <view
      v-if="loading"
      class="loading-wrap"
    >
      <text class="loading-text">加载中...</text>
    </view>

    <!-- Error -->
    <view
      v-else-if="error"
      class="error-wrap"
    >
      <text class="error-text">{{ error }}</text>
      <view
        class="retry-btn"
        @tap="loadItems"
      >
        <text class="retry-btn-text">重试</text>
      </view>
    </view>

    <!-- Content -->
    <view
      v-else
      class="shopping-content"
    >
      <!-- Progress Bar -->
      <view class="progress-card">
        <view class="progress-header">
          <text class="progress-label">买菜进度</text>
          <text class="progress-count">{{ checkedCount }}/{{ items.length }}</text>
        </view>
        <view class="progress-bar">
          <view
            class="progress-fill"
            :style="{ width: progressPercent + '%' }"
          />
        </view>
        <text
          v-if="allDone"
          class="progress-done"
        >
          全部买齐啦！
        </text>
      </view>

      <!-- Shopping Items List -->
      <view
        v-if="items.length > 0"
        class="items-list"
      >
        <ShoppingItem
          v-for="item in items"
          :key="item.itemId"
          :item="item"
          @toggle="handleToggle"
          @delete="handleDelete"
          @edit="handleEdit"
        />
      </view>

      <!-- Empty State -->
      <EmptyState
        v-else
        icon="🛒"
        text="还没有购物项，添加一个吧"
      />

      <!-- Add Item -->
      <view class="add-bar">
        <input
          v-model="newItemName"
          class="add-input"
          placeholder="添加购物项..."
          confirm-type="done"
          @confirm="handleAdd"
        >
        <view
          class="add-btn"
          :class="{ disabled: !newItemName.trim() }"
          @tap="handleAdd"
        >
          <text class="add-btn-text">添加</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  getShoppingList,
  addShoppingItem,
  checkShoppingItem,
  updateShoppingItem,
  deleteShoppingItem,
} from '../../api/shopping'
import type { ShoppingItemData } from '../../api/shopping'
import ShoppingItem from '../../components/ShoppingItem.vue'
import EmptyState from '../../components/EmptyState.vue'
import { usePolling } from '../../utils/polling'

const orderId = ref<number>(0)
const items = ref<ShoppingItemData[]>([])
const loading = ref(true)
const error = ref('')
const newItemName = ref('')

onLoad((options) => {
  if (options?.id) {
    orderId.value = Number(options.id)
  }
})

onMounted(() => {
  if (orderId.value) {
    loadItems()
  } else {
    error.value = '订单ID无效'
    loading.value = false
  }
})

async function loadItems() {
  loading.value = true
  error.value = ''
  try {
    const res = await getShoppingList(orderId.value)
    if (res.success && res.data) {
      items.value = res.data
    } else {
      error.value = res.message || '加载失败'
    }
  } catch {
    error.value = '网络错误，请稍后重试'
  } finally {
    loading.value = false
  }
}

/** 本页每次修改成功后递增，用来丢弃修改之前发出、之后才返回的刷新结果 */
let localChanges = 0

usePolling(async () => {
  if (loading.value || error.value) return
  const changesBefore = localChanges
  const res = await getShoppingList(orderId.value)
  if (res.success && res.data && changesBefore === localChanges) items.value = res.data
})

/** 用服务端返回的最新内容更新一项；刷新可能已经先拿到了新增的项，不能重复添加 */
function applyItem(updated: ShoppingItemData) {
  localChanges += 1
  const idx = items.value.findIndex((i) => i.itemId === updated.itemId)
  if (idx === -1) items.value.push(updated)
  else items.value[idx] = updated
}

const checkedCount = computed(() => items.value.filter((i) => i.checked).length)
const progressPercent = computed(() =>
  items.value.length === 0 ? 0 : Math.round((checkedCount.value / items.value.length) * 100)
)
const allDone = computed(() => items.value.length > 0 && checkedCount.value === items.value.length)

async function handleToggle(item: ShoppingItemData) {
  try {
    const res = await checkShoppingItem(item.itemId, !item.checked)
    if (res.success && res.data) {
      applyItem(res.data)
    } else {
      uni.showToast({ title: res.message || '操作失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}

async function handleDelete(item: ShoppingItemData) {
  try {
    const res = await deleteShoppingItem(item.itemId)
    if (res.success) {
      localChanges += 1
      items.value = items.value.filter((i) => i.itemId !== item.itemId)
      uni.showToast({ title: '已删除', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || '删除失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}

async function handleEdit(item: ShoppingItemData, name: string) {
  try {
    const res = await updateShoppingItem(item.itemId, name)
    if (res.success && res.data) {
      applyItem(res.data)
      uni.showToast({ title: '已更新', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || '更新失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}

async function handleAdd() {
  const name = newItemName.value.trim()
  if (!name) return
  try {
    const res = await addShoppingItem(orderId.value, name)
    if (res.success && res.data) {
      applyItem(res.data)
      newItemName.value = ''
    } else {
      uni.showToast({ title: res.message || '添加失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}
</script>

<style scoped>
.shopping-page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.loading-wrap,
.error-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 20rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #999;
}

.error-text {
  font-size: 28rpx;
  color: #ff6b81;
}

.retry-btn {
  padding: 16rpx 48rpx;
  background-color: #ff6b81;
  border-radius: 12rpx;
}

.retry-btn-text {
  color: #fff;
  font-size: 28rpx;
}

.shopping-content {
  padding: 20rpx;
  padding-bottom: 180rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

/* Progress Card */
.progress-card {
  background-color: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.progress-label {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}

.progress-count {
  font-size: 28rpx;
  color: #ff6b81;
  font-weight: bold;
}

.progress-bar {
  height: 16rpx;
  background-color: #f0f0f0;
  border-radius: 8rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #ff6b81, #ff8e9e);
  border-radius: 8rpx;
  transition: width 0.3s;
}

.progress-done {
  display: block;
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #ff6b81;
  text-align: center;
}

/* Items List */
.items-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

/* Add Bar */
.add-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  background-color: #fff;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.05);
  gap: 16rpx;
}

.add-input {
  flex: 1;
  height: 72rpx;
  padding: 0 24rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  font-size: 28rpx;
}

.add-btn {
  padding: 0 32rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #ff6b81, #ff8e9e);
  border-radius: 12rpx;
}

.add-btn.disabled {
  opacity: 0.5;
}

.add-btn-text {
  font-size: 28rpx;
  color: #fff;
  font-weight: bold;
}
</style>
