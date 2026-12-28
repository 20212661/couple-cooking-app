<template>
  <view class="meal-photos">
    <image
      class="photo-main"
      :src="images[0]"
      mode="aspectFill"
    />
    <view
      v-if="images.length > 1"
      class="photo-side"
    >
      <image
        v-for="(src, index) in images.slice(1, 3)"
        :key="index"
        class="photo-small"
        :src="src"
        mode="aspectFill"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  /** 最多显示前三张；高度由外层决定 */
  images: string[]
}>()
</script>

<style scoped>
.meal-photos {
  display: flex;
  gap: 6rpx;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: var(--radius);
}

.photo-main {
  flex: 2;
  width: 0;
  height: 100%;
}

.photo-side {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}

.photo-small {
  flex: 1;
  width: 100%;
  height: 0;
}
</style>
