<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { useUserStore } from './stores/user'

onLaunch(async () => {
  const userStore = useUserStore()
  const state = await userStore.initUser()
  if (state === 'guest') {
    uni.reLaunch({ url: '/pages/login/index' })
  } else if (state === 'offline') {
    uni.showToast({ title: '网络异常，请稍后重试', icon: 'none' })
  } else if (!userStore.isBound()) {
    uni.reLaunch({ url: '/pages/couple/index' })
  }
})
</script>

<style>
/*
 * 全局样式：设计变量 + 各页面共用的 ui-* 类。
 * 页面和组件里不要写死颜色，统一用下面的变量。
 */
page {
  /* 底色与文字 */
  --bg: #faf9f5;
  --surface: #ffffff;
  --fill: #f0eee6;
  --line: #e8e6dc;
  --control: #96948b;
  --ink: #1f1e1d;
  --ink-2: #5e5d59;
  --ink-3: #73726c;
  /* 陶土色：主要操作和当前进度；橄榄绿：已完成 */
  --accent: #ba5636;
  --accent-soft: #f7ebe1;
  --done: #5f7148;
  --done-soft: #edf0e6;
  --danger: #b3402e;
  /* 标题用衬线体，系统没有时退回默认字体 */
  --serif: Georgia, 'Songti SC', 'Noto Serif CJK SC', 'Noto Serif SC', 'Source Han Serif SC', serif;
  --radius: 24rpx;

  background-color: var(--bg);
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif;
}

/* 页面容器 */
.ui-page {
  box-sizing: border-box;
  min-height: 100vh;
  padding: 32rpx 32rpx calc(48rpx + env(safe-area-inset-bottom));
  background-color: var(--bg);
}

/* 底部有固定操作栏的页面 */
.ui-page.with-bar {
  padding-bottom: calc(200rpx + env(safe-area-inset-bottom));
}

/* 文字 */
.ui-h1 {
  display: block;
  font-family: var(--serif);
  font-size: 48rpx;
  font-weight: 600;
  line-height: 1.35;
  color: var(--ink);
}

.ui-h2 {
  display: block;
  font-family: var(--serif);
  font-size: 34rpx;
  font-weight: 600;
  line-height: 1.4;
  color: var(--ink);
}

.ui-hint {
  display: block;
  font-size: 26rpx;
  line-height: 1.6;
  color: var(--ink-3);
}

/* 卡片：用细边框区分层次，不用阴影 */
.ui-card {
  box-sizing: border-box;
  padding: 32rpx;
  background-color: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.ui-section {
  margin-top: 48rpx;
}

.ui-section > .ui-h2 {
  margin-bottom: 20rpx;
}

/* 按钮 */
.ui-btn {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 92rpx;
  margin: 0;
  padding: 0 40rpx;
  font-size: 30rpx;
  font-weight: 500;
  line-height: 1;
  color: var(--ink);
  background-color: var(--fill);
  border: none;
  border-radius: 20rpx;
}

.ui-btn::after {
  border: none;
}

.ui-btn.primary {
  color: #ffffff;
  background-color: var(--accent);
}

.ui-btn.grow {
  flex: 1;
}

.ui-btn.disabled {
  opacity: 0.45;
}

/* 盖掉原生 button 自带的禁用样式 */
.ui-btn.ui-btn[disabled] {
  color: var(--ink);
  background-color: var(--fill);
  opacity: 0.45;
}

.ui-btn.primary[disabled] {
  color: #ffffff;
  background-color: var(--accent);
}

/* 固定在底部的操作栏 */
.ui-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background-color: var(--bg);
  border-top: 1px solid var(--line);
}

/* 输入框 */
.ui-input {
  box-sizing: border-box;
  height: 84rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  color: var(--ink);
  background-color: var(--bg);
  border: 1px solid var(--line);
  border-radius: 16rpx;
}

/* 加载中、出错、没有内容 */
.ui-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 28rpx;
  min-height: 60vh;
  font-size: 28rpx;
  color: var(--ink-3);
}
</style>
