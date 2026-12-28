import type { OrderHistoryItem } from '../api/order'
import { useCartStore } from '../stores/cart'
import { useMealStore } from '../stores/meal'

/** 再来一单：把历史订单的菜放进购物车，回到点菜页；已经删除的菜会在菜单刷新后去掉 */
export async function reorder(order: OrderHistoryItem) {
  const meal = useMealStore()
  try {
    await meal.refresh()
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
    return
  }
  if (!meal.canPick) {
    uni.showToast({ title: '先完成正在进行的这一餐吧', icon: 'none' })
    return
  }
  useCartStore().replace(order.items.map((item) => ({
    dish: { ...item.dish, dishId: item.dishId },
    quantity: item.quantity,
    notes: item.notes,
  })))
  uni.switchTab({ url: '/pages/index/index' })
}
