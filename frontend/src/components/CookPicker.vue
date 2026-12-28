<template>
  <view class="cook-picker">
    <view class="choices">
      <view
        v-for="choice in COOK_CHOICES"
        :key="choice.value"
        class="choice"
        :class="{ active: modelValue === choice.value }"
        @tap="emit('update:modelValue', choice.value)"
      >
        <view class="choice-faces">
          <view
            v-if="choice.value !== 'partner_order_self_cook'"
            class="choice-face"
          >
            <UserAvatar
              size="small"
              :url="userStore.partner?.avatarUrl ?? ''"
              :name="userStore.partnerName"
              tone="partner"
            />
          </view>
          <view
            v-if="choice.value !== 'self_order_partner_cook'"
            class="choice-face"
          >
            <UserAvatar
              size="small"
              :url="userStore.profile?.avatarUrl ?? ''"
              :name="userStore.myName"
            />
          </view>
        </view>
        <text class="choice-title">{{ choice.title }}</text>
      </view>
    </view>
    <text class="choice-hint">{{ hint }}</text>
    <view
      class="solo"
      @tap="toggleSolo"
    >
      <view
        class="solo-check"
        :class="{ checked: isSolo }"
      >
        <text v-if="isSolo">✓</text>
      </view>
      <text>{{ SOLO_CHOICE.title }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import UserAvatar from './UserAvatar.vue'
import { useUserStore } from '../stores/user'
import { COOK_CHOICES, SOLO_CHOICE, SOLO_MODE, cookChoice, lastCookChoice } from '../utils/role'

const props = defineProps<{
  modelValue: string
  /** 中途换人时，传入现在的分工 */
  current?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const userStore = useUserStore()
const isSolo = computed(() => props.modelValue === SOLO_MODE)
const hint = computed(() => {
  const choice = cookChoice(props.modelValue)
  if (!props.current) return choice?.hint ?? ''
  return props.modelValue === props.current ? '现在是这样分工，点一下换成别的' : choice?.switchHint ?? ''
})

/** 取消「只有我自己吃」时，回到之前选的那个 */
const previous = ref('')
watch(() => props.modelValue, (mode) => {
  if (mode !== SOLO_MODE) previous.value = mode
}, { immediate: true })

function toggleSolo() {
  const back = previous.value || lastCookChoice(userStore.profile?.userId ?? 0)
  emit('update:modelValue', isSolo.value ? back : SOLO_MODE)
}
</script>

<style scoped>
.choices {
  display: flex;
  gap: 16rpx;
}

.choice {
  box-sizing: border-box;
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
  min-width: 0;
  padding: 26rpx 8rpx 22rpx;
  border: 3rpx solid var(--line);
  border-radius: var(--radius);
}

.choice.active {
  background-color: var(--primary-soft);
  border-color: var(--outline);
}

.choice-faces {
  display: flex;
}

.choice-face {
  padding: 4rpx;
  background-color: var(--surface);
  border-radius: 50%;
}

.choice-face + .choice-face {
  margin-left: -20rpx;
}

.choice-title {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--ink);
}

.choice-hint {
  display: block;
  margin-top: 20rpx;
  font-size: 25rpx;
  line-height: 1.5;
  text-align: center;
  color: var(--ink-2);
}

.solo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  padding: 16rpx 0 0;
  font-size: 24rpx;
  color: var(--ink-3);
}

.solo-check {
  box-sizing: border-box;
  width: 32rpx;
  height: 32rpx;
  font-size: 20rpx;
  font-weight: 700;
  line-height: 26rpx;
  text-align: center;
  color: var(--on-primary);
  border: 3rpx solid var(--control);
  border-radius: 50%;
}

.solo-check.checked {
  background-color: var(--primary);
  border-color: var(--outline);
}
</style>
