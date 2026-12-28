<template>
  <view
    class="wish-btn"
    @tap.stop="emit('toggle')"
  >
    <image
      class="wish-icon"
      :src="`/static/icon/${wished ? 'heart-fill' : light ? 'heart-white' : 'heart'}.png`"
      mode="aspectFit"
    />
    <text
      v-if="label"
      class="wish-label"
    >
      {{ label }}
    </text>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  wished: boolean
  /** 放在照片上时用白色图标 */
  light?: boolean
  label?: string
}>()

const emit = defineEmits<{
  toggle: []
}>()
</script>

<style scoped>
.wish-btn {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 10rpx;
  /* 图标小，点按范围要够大 */
  padding: 14rpx;
  margin: -14rpx;
}

.wish-icon {
  width: 36rpx;
  height: 36rpx;
}

.wish-label {
  font-size: 26rpx;
  color: var(--ink);
}
</style>
