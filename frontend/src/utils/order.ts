import type { OrderDetail, OrderItem } from '../api/order'

export interface Progress {
  done: number
  total: number
}

function countChecked(items: { checked: boolean }[]): Progress {
  return { done: items.filter((i) => i.checked).length, total: items.length }
}

/** 「一起做」时 cookUserId 为 null，双方都可以操作 */
export function canUserCook(order: OrderDetail, userId: number): boolean {
  return order.cookUserId === null || order.cookUserId === userId
}

/** 当前状态的一句话说明，以当前用户的视角描述 */
export function orderHeadline(order: OrderDetail, userId: number): string {
  const canCook = canUserCook(order, userId)
  const map: Record<string, string> = {
    'draft': '正在选菜中，选好就提交吧',
    'pending_confirm': canCook ? '等你确认接单' : '已提交，等待对方确认接单',
    'waiting_shopping': canCook ? '已确认！快去买菜吧' : 'TA接单了，正在买菜',
    'cooking': canCook ? '开始做饭啦，跟着步骤来' : 'TA正在做饭，等着开饭吧',
    'completed': '这餐完成啦，好吃！',
    'cancelled': '订单已取消',
  }
  return map[order.status] ?? ''
}

export function shoppingProgress(order: OrderDetail): Progress {
  return countChecked(order.shoppingItems)
}

/** 做饭进度；传入 dishId 时只统计这道菜 */
export function cookingProgress(order: OrderDetail, dishId?: number): Progress {
  return countChecked(order.cookingSteps.filter((s) => dishId === undefined || s.dishId === dishId))
}

/** 例如「番茄炒蛋 ×2、可乐鸡翅」 */
export function dishSummary(items: OrderItem[]): string {
  if (items.length === 0) return '还没有选菜'
  return items.map((i) => (i.quantity > 1 ? `${i.dish.name} ×${i.quantity}` : i.dish.name)).join('、')
}
