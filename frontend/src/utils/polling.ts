import { onHide, onShow, onUnload } from '@dcloudio/uni-app'

const POLL_INTERVAL_MS = 5000

/**
 * 页面可见期间定时执行 task，用来及时看到另一半的操作；页面隐藏或关闭后停止。
 * 上一次完成后才开始计时，网络慢时不会堆积请求。
 * task 失败时静默，等下一次重试；首次加载和错误提示由页面自己负责。
 */
export function usePolling(task: () => Promise<void>) {
  let timer: ReturnType<typeof setTimeout> | undefined
  // 每次 start / stop 都会改变，让仍在执行的旧一轮不再续约
  let round = 0

  function schedule(current: number) {
    timer = setTimeout(async () => {
      try {
        await task()
      } catch {
        // 静默，等下一次
      }
      if (current === round) schedule(current)
    }, POLL_INTERVAL_MS)
  }

  function stop() {
    round += 1
    clearTimeout(timer)
  }

  onShow(() => {
    stop()
    schedule(round)
  })
  onHide(stop)
  onUnload(stop)
}
