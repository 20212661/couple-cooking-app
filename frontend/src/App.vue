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
  /* 底色与文字 */
  --bg: #f5f5f5;
  /* 页面顶部的浅黄色，要和 pages.json 的导航栏颜色一致 */
  --wash: #ffe686;
  /* 首页和登录页最顶部，比 --wash 深一档 */
  --wash-deep: #ffd83d;
  --surface: #ffffff;
  --fill: #f6f6f6;
  --line: #eeeeee;
  --control: #999999;
  --ink: #222222;
  --ink-2: #595959;
  --ink-3: #737373;
  /* 明黄：按钮、进度条，上面的文字用 --on-primary */
  --primary: #ffd426;
  --on-primary: #222222;
  /* 橙色：当前进度、选中状态和「我」；文字用较深的 --accent，线条和色块用 --highlight */
  --accent: #c94208;
  --highlight: #ff7a1a;
  --accent-soft: #fff1e0;
  /* 蓝色：另一半；绿色：已完成 */
  --partner: #2c6acb;
  --partner-soft: #e7f0ff;
  --done: #1c7f57;
  --done-soft: #e3f6ec;
  --danger: #c4302b;
  --radius: 28rpx;
  --shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.04);

  background-color: var(--bg);
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif;
}

/* #ifdef H5 */
/* 电脑上页面居中显示（宽度见 pages.json 的 maxWidth），两侧用灰色隔开 */
@media (min-width: 451px) {
  body {
    background-color: #e4e4e4;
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
  padding: 24rpx 28rpx calc(48rpx + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, var(--wash) 0, var(--bg) 420rpx);
}

/* 底部有固定操作栏的页面 */
.ui-page.with-bar {
  padding-bottom: calc(200rpx + env(safe-area-inset-bottom));
}

/* 文字 */
.ui-h1 {
  display: block;
  font-size: 44rpx;
  font-weight: 700;
  line-height: 1.35;
  color: var(--ink);
}

.ui-h2 {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  line-height: 1.4;
  color: var(--ink);
}

.ui-hint {
  display: block;
  font-size: 25rpx;
  line-height: 1.6;
  color: var(--ink-3);
}

.ui-card {
  box-sizing: border-box;
  padding: 28rpx;
  background-color: var(--surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.ui-section {
  margin-top: 24rpx;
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
  font-weight: 600;
  line-height: 1;
  color: var(--ink);
  background: var(--fill);
  border: none;
  border-radius: 46rpx;
}

.ui-btn::after {
  border: none;
}

.ui-btn.primary {
  color: var(--on-primary);
  background: var(--primary);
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
  background: var(--fill);
  opacity: 0.45;
}

.ui-btn.primary[disabled] {
  color: var(--on-primary);
  background: var(--primary);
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
  padding: 18rpx 28rpx calc(18rpx + env(safe-area-inset-bottom));
  background-color: var(--surface);
  box-shadow: 0 -6rpx 24rpx rgba(0, 0, 0, 0.05);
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
  background-color: rgba(0, 0, 0, 0.5);
}

.ui-sheet {
  box-sizing: border-box;
  width: 100%;
  padding: 36rpx 28rpx calc(36rpx + env(safe-area-inset-bottom));
  background-color: var(--surface);
  border-radius: 36rpx 36rpx 0 0;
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
  height: 84rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  color: var(--ink);
  background-color: var(--fill);
  border-radius: 20rpx;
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
