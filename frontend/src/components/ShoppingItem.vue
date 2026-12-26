<template>
  <view
    class="shopping-item"
    :class="{ checked: item.checked }"
  >
    <!-- Checkbox -->
    <view
      class="checkbox"
      :class="{ active: item.checked }"
      @tap="emit('toggle', item)"
    >
      <text
        v-if="item.checked"
        class="check-icon"
      >
        ✓
      </text>
    </view>

    <!-- Name -->
    <view class="item-content">
      <input
        v-if="editing"
        v-model="editName"
        class="name-input"
        :focus="true"
        confirm-type="done"
        @confirm="confirmEdit"
        @blur="confirmEdit"
      >
      <text
        v-else
        class="item-name"
        @longpress="startEdit"
      >
        {{ item.name }}
      </text>
    </view>

    <!-- Actions -->
    <view class="item-actions">
      <view
        class="action-icon"
        @tap="startEdit"
      >
        <text class="action-text">✎</text>
      </view>
      <view
        class="action-icon delete"
        @tap="emit('delete', item)"
      >
        <text class="action-text">×</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { ShoppingItemData } from '../api/shopping'

const props = defineProps<{
  item: ShoppingItemData
}>()

const emit = defineEmits<{
  toggle: [item: ShoppingItemData]
  delete: [item: ShoppingItemData]
  edit: [item: ShoppingItemData, name: string]
}>()

const editing = ref(false)
const editName = ref('')

function startEdit() {
  editName.value = props.item.name
  editing.value = true
}

// 键盘「完成」和失焦都会触发，只处理第一次
function confirmEdit() {
  if (!editing.value) return
  const name = editName.value.trim()
  editing.value = false
  if (!name || name === props.item.name) return
  emit('edit', props.item, name)
}
</script>

<style scoped>
.shopping-item {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  background-color: #fff;
  border-radius: 16rpx;
  gap: 16rpx;
}

.shopping-item.checked {
  opacity: 0.6;
}

.checkbox {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  border: 3rpx solid #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.checkbox.active {
  background-color: #ff6b81;
  border-color: #ff6b81;
}

.check-icon {
  font-size: 26rpx;
  color: #fff;
  font-weight: bold;
}

.item-content {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 28rpx;
  color: #333;
}

.checked .item-name {
  text-decoration: line-through;
  color: #999;
}

.name-input {
  font-size: 28rpx;
  color: #333;
  padding: 4rpx 0;
  border-bottom: 2rpx solid #ff6b81;
}

.item-actions {
  display: flex;
  gap: 8rpx;
  flex-shrink: 0;
}

.action-icon {
  width: 52rpx;
  height: 52rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
  background-color: #f5f5f5;
}

.action-text {
  font-size: 28rpx;
  color: #999;
}

.action-icon.delete .action-text {
  color: #ff6b81;
  font-size: 36rpx;
}
</style>
