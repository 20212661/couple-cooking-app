<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { useUserStore } from './stores/user'

onLaunch(async () => {
  console.log('App Launch')
  const userStore = useUserStore()
  const ok = await userStore.initUser()
  if (ok) {
    // User is logged in — redirect if needed
    // Tab pages are auto-loaded by tabBar, only redirect if user should be elsewhere
    if (!userStore.isBound()) {
      uni.reLaunch({ url: '/pages/couple/index' })
    }
  } else {
    uni.reLaunch({ url: '/pages/login/index' })
  }
})
</script>

<style>
page {
  background-color: #f5f5f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
</style>
