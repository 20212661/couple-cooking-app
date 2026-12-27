export interface RoleModeInfo {
  value: string
  title: string
  desc: string
  icon: string
}

/** 四种用餐模式，文案均以当前用户的视角描述 */
export const ROLE_MODES: RoleModeInfo[] = [
  { value: 'self_order_partner_cook', title: '我点TA做', desc: '我来点菜，TA来做饭', icon: '/static/icon/cook.png' },
  { value: 'partner_order_self_cook', title: 'TA点我做', desc: 'TA来点菜，我来做饭', icon: '/static/icon/cooking.png' },
  { value: 'together', title: '一起做', desc: '一起商量，一起动手', icon: '/static/icon/together.png' },
  { value: 'self_order_self_cook', title: '自己做自己吃', desc: '自己搞定一切', icon: '/static/icon/solo.png' },
]

interface OrderRoles {
  roleMode: string
  dinerUserId: number | null
  cookUserId: number | null
}

export function roleModeTitle(mode: string): string {
  return ROLE_MODES.find((m) => m.value === mode)?.title ?? mode
}

/**
 * 订单的 roleMode 以创建者的视角存储，另一半看到时「我」和「TA」要对调，
 * 因此根据实际的点餐者 / 做饭者换算成当前用户视角的模式。
 */
export function roleModeForUser(order: OrderRoles, userId: number): string {
  if (order.dinerUserId === null || order.dinerUserId === order.cookUserId) return order.roleMode
  if (order.dinerUserId === userId) return 'self_order_partner_cook'
  if (order.cookUserId === userId) return 'partner_order_self_cook'
  return order.roleMode
}

/** 当前用户视角的模式名称 */
export function roleLabelForUser(order: OrderRoles, userId: number): string {
  if (order.roleMode === 'self_order_self_cook' && order.dinerUserId !== userId) return 'TA自己做自己吃'
  return roleModeTitle(roleModeForUser(order, userId))
}

/** 对方发起的切换请求以对方视角描述，换算成我的视角 */
export function partnerRequestTitle(mode: string): string {
  if (mode === 'self_order_partner_cook') return roleModeTitle('partner_order_self_cook')
  if (mode === 'partner_order_self_cook') return roleModeTitle('self_order_partner_cook')
  if (mode === 'self_order_self_cook') return 'TA自己做自己吃'
  return roleModeTitle(mode)
}
