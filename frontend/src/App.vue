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
page {
  background-color: #f5f5f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
</style>
