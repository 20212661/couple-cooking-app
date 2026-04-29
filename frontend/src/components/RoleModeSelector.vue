<template>
  <view class="role-mode-selector">
    <view class="section-label">
      <text class="section-label-text">选择本餐模式</text>
    </view>
    <view class="mode-grid">
      <view
        v-for="mode in modes"
        :key="mode.value"
        class="mode-card"
        :class="{ active: modelValue === mode.value }"
        @tap="$emit('update:modelValue', mode.value)"
      >
        <text class="mode-icon">{{ mode.icon }}</text>
        <text class="mode-title">{{ mode.title }}</text>
        <text class="mode-desc">{{ mode.desc }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
interface RoleMode {
  value: string
  icon: string
  title: string
  desc: string
}

defineProps<{
  modelValue: string
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()

const modes: RoleMode[] = [
  {
    value: 'self_order_partner_cook',
    icon: '🍽️',
    title: '我点TA做',
    desc: '我来点菜，TA来做饭',
  },
  {
    value: 'partner_order_self_cook',
    icon: '👨‍🍳',
    title: 'TA点我做',
    desc: 'TA来点菜，我来做饭',
  },
  {
    value: 'together',
    icon: '🤝',
    title: '一起做',
    desc: '一起商量，一起动手',
  },
  {
    value: 'self_order_self_cook',
    icon: '🙋',
    title: '自己做自己吃',
    desc: '自己搞定一切',
  },
]
</script>

<style scoped>
.role-mode-selector {
  margin-bottom: 30rpx;
}

.section-label {
  margin-bottom: 20rpx;
}

.section-label-text {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.mode-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.mode-card {
  width: calc(50% - 10rpx);
  background-color: #fff;
  border-radius: 20rpx;
  padding: 30rpx 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  border: 4rpx solid transparent;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
  transition: all 0.2s;
}

.mode-card.active {
  border-color: #ff6b81;
  background-color: #fff5f7;
}

.mode-icon {
  font-size: 56rpx;
}

.mode-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.mode-card.active .mode-title {
  color: #ff6b81;
}

.mode-desc {
  font-size: 22rpx;
  color: #999;
  text-align: center;
}
</style>
