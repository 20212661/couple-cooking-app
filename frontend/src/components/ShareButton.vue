<template>
  <!-- #ifdef MP-WEIXIN -->
  <!-- 点击后由所在页面的 onShareAppMessage 提供卡片内容 -->
  <button
    class="share-btn"
    :class="{ small }"
    open-type="share"
  >
    {{ label }}
  </button>
  <!-- #endif -->
  <!-- #ifndef MP-WEIXIN -->
  <button
    class="share-btn"
    :class="{ small }"
    @tap="copyLink"
  >
    {{ label }}
  </button>
  <!-- #endif -->
</template>

<script setup lang="ts">
import type { ShareCard } from '../utils/share'

const props = defineProps<{
  label: string
  card: ShareCard
  small?: boolean
}>()

/** 网页版没有微信转发，改为复制链接 */
function copyLink() {
  uni.setClipboardData({
    data: `${props.card.title}\n${location.origin}${location.pathname}#${props.card.path}`,
    success: () => {
      uni.showToast({ title: '链接已复制，发给TA吧', icon: 'none' })
    },
  })
}
</script>

<style scoped>
.share-btn {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 96rpx;
  padding: 0 40rpx;
  margin: 0;
  font-size: 29rpx;
  font-weight: 500;
  line-height: 1;
  color: var(--surface);
  background: var(--ink);
  border-radius: var(--radius);
}

.share-btn::after {
  border: none;
}

.share-btn.small {
  width: auto;
  height: 60rpx;
  padding: 0 26rpx;
  font-size: 25rpx;
  color: var(--on-primary);
  background: var(--primary);
  border-radius: 30rpx;
}
</style>
