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
  --bg: #f8f4f2;
  /* 页面顶部的浅粉色，要和 pages.json 的导航栏颜色一致 */
  --wash: #ffdfe1;
  --surface: #ffffff;
  --fill: #f7f0ee;
  --line: #f2e9e6;
  --control: #a08f90;
  --ink: #2b2023;
  --ink-2: #6a5c5f;
  --ink-3: #807275;
  /* 莓果粉：主要操作、当前进度和「我」；蓝色：另一半；绿色：已完成 */
  --accent: #d9345a;
  --accent-soft: #ffebee;
  --accent-grad: linear-gradient(90deg, #f0506e, #d9345a);
  --partner: #2c6acb;
  --partner-soft: #e7f0ff;
  --done: #1c7f57;
  --done-soft: #e3f6ec;
  --sun: #ffd451;
  --danger: #c4302b;
  --radius: 28rpx;
  --shadow: 0 6rpx 24rpx rgba(120, 50, 60, 0.07);

  background-color: var(--bg);
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif;
}

/* 页面容器 */
.ui-page {
  box-sizing: border-box;
  min-height: 100vh;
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
  color: #ffffff;
  background: var(--accent-grad);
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
  color: #ffffff;
  background: var(--accent-grad);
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
  padding: 18rpx 28rpx calc(18rpx + env(safe-area-inset-bottom));
  background-color: var(--surface);
  box-shadow: 0 -6rpx 24rpx rgba(120, 50, 60, 0.07);
}

/* 从底部弹出的面板 */
.ui-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  background-color: rgba(43, 32, 35, 0.5);
}

.ui-sheet {
  box-sizing: border-box;
  width: 100%;
  padding: 36rpx 28rpx calc(36rpx + env(safe-area-inset-bottom));
  background-color: var(--bg);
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
