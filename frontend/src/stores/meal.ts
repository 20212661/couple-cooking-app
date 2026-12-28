import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { getCurrentOrder } from '../api/order'
import type { OrderDetail } from '../api/order'

/** 正在进行的这一餐，点菜相关的页面共用 */
export const useMealStore = defineStore('meal', () => {
  const currentOrder = ref<OrderDetail | null>(null)
  const loaded = ref(false)

  /** 还没提交的订单，两个人都可以继续往里加菜 */
  const draft = computed(() => (currentOrder.value?.status === 'draft' ? currentOrder.value : null))
  /** 已经提交的订单结束之前，不能再点菜 */
  const canPick = computed(() => loaded.value && (!currentOrder.value || draft.value !== null))

  async function refresh() {
    const res = await getCurrentOrder()
    if (!res.success) return
    currentOrder.value = res.data ?? null
    loaded.value = true
  }

  function clear() {
    currentOrder.value = null
    loaded.value = false
  }

  return { currentOrder, loaded, draft, canPick, refresh, clear }
})
