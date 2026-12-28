<template>
  <view
    class="icon-bubble"
    :class="[tint, size]"
  >
    <image
      class="bubble-icon"
      :src="`/static/icon/${name}.png`"
      mode="aspectFit"
    />
  </view>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  /** static/icon 里的文件名 */
  name: string
  tint?: 'yellow' | 'pink' | 'blue' | 'green' | 'orange'
  size?: 'medium' | 'large'
}>(), { tint: 'yellow', size: 'medium' })
</script>

<style scoped>
.icon-bubble {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
}

.icon-bubble.large {
  width: 100rpx;
  height: 100rpx;
}

.bubble-icon {
  width: 56%;
  height: 56%;
}

.yellow {
  background-color: var(--tint-yellow);
}

.pink {
  background-color: var(--tint-pink);
}

.blue {
  background-color: var(--tint-blue);
}

.green {
  background-color: var(--tint-green);
}

.orange {
  background-color: var(--tint-orange);
}
</style>
