<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { useUserStore } from './stores/user'

onLaunch(async (options) => {
  const userStore = useUserStore()
  userStore.rememberInvite(options?.query)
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
  /* 黑、白、暖灰为主，照片负责颜色 */
  --bg: #ffffff;
  --surface: #ffffff;
  --fill: #f5f4f0;
  --line: #e9e7e1;
  --control: #b9b7af;
  --ink: #191917;
  --ink-2: #55544e;
  --ink-3: #75736b;
  /* 明黄只做点睛：选中、当前进度、TA的心愿，上面的文字用 --on-primary */
  --primary: #ffd426;
  --primary-soft: #fff4c2;
  --on-primary: #191917;
  --danger: #b3261e;
  --radius: 16rpx;

  background-color: var(--bg);
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif;
}

/* #ifdef H5 */
/* 隐藏页面滚动条：它出现和消失时窗口宽度会变，居中的页面会左右跳，底部栏也会对不齐 */
html {
  scrollbar-width: none;
}

html::-webkit-scrollbar {
  display: none;
}

/* 电脑上页面居中显示（宽度见 pages.json 的 maxWidth），两侧用灰色隔开 */
@media (min-width: 451px) {
  body {
    background-color: #eceae4;
  }

  /* 下拉刷新条默认和窗口一样宽，会撑出横向滚动条 */
  uni-page-refresh {
    max-width: 450px;
  }
}
/* #endif */

/* 页面容器 */
.ui-page {
  box-sizing: border-box;
  min-height: calc(100vh - var(--window-top) - var(--window-bottom));
  padding: 24rpx 40rpx calc(64rpx + env(safe-area-inset-bottom));
  background-color: var(--bg);
}

/* 底部有固定操作栏的页面 */
.ui-page.with-bar {
  padding-bottom: calc(200rpx + env(safe-area-inset-bottom));
}

/* 文字 */
.ui-h1 {
  display: block;
  font-size: 52rpx;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 1rpx;
  color: var(--ink);
}

.ui-h2 {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  line-height: 1.4;
  color: var(--ink);
}

.ui-hint {
  display: block;
  font-size: 24rpx;
  line-height: 1.6;
  color: var(--ink-3);
}

/* 区块之间用细线分开，不套卡片 */
.ui-card {
  box-sizing: border-box;
  padding: 40rpx 0;
  border-top: 1px solid var(--line);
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
  height: 96rpx;
  margin: 0;
  padding: 0 40rpx;
  font-size: 29rpx;
  font-weight: 500;
  line-height: 1;
  letter-spacing: 1rpx;
  color: var(--ink);
  background: var(--fill);
  border: none;
  border-radius: var(--radius);
}

.ui-btn::after {
  border: none;
}

.ui-btn.primary {
  color: var(--surface);
  background: var(--ink);
}

.ui-btn.grow {
  flex: 1;
}

.ui-btn.disabled {
  opacity: 0.4;
}

/* 盖掉原生 button 自带的禁用样式 */
.ui-btn.ui-btn[disabled] {
  color: var(--ink);
  background: var(--fill);
  opacity: 0.4;
}

.ui-btn.primary[disabled] {
  color: var(--surface);
  background: var(--ink);
}

/* 固定在底部的操作栏 */
.ui-bar {
  position: fixed;
  /* --window-left / right 是电脑上页面居中后两侧的留白，手机和小程序里为 0 */
  left: var(--window-left);
  right: var(--window-right);
  bottom: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx 40rpx calc(20rpx + env(safe-area-inset-bottom));
  background-color: var(--surface);
  border-top: 1px solid var(--line);
}

/* 从底部弹出的面板 */
.ui-mask {
  position: fixed;
  top: 0;
  left: var(--window-left);
  right: var(--window-right);
  bottom: 0;
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  background-color: rgba(25, 25, 23, 0.55);
}

.ui-sheet {
  box-sizing: border-box;
  width: 100%;
  padding: 44rpx 40rpx calc(36rpx + env(safe-area-inset-bottom));
  background-color: var(--surface);
  border-radius: 28rpx 28rpx 0 0;
}

.ui-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.ui-sheet-action {
  padding: 12rpx 0 12rpx 32rpx;
  font-size: 27rpx;
  color: var(--ink-3);
}

/* 输入框 */
.ui-input {
  box-sizing: border-box;
  height: 88rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  color: var(--ink);
  background-color: var(--fill);
  border-radius: var(--radius);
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
