import { request } from './request'

export interface OrderDish {
  name: string
  description: string
  imageUrl: string
  category: string
  difficulty: string
  cookingTime: number
}

export interface OrderItem {
  itemId: number
  dishId: number
  quantity: number
  notes: string
  dish: OrderDish
}

export interface ShoppingItem {
  itemId: number
  name: string
  checked: boolean
  createdAt: string
}

export interface CookingStep {
  stepId: number
  dishId: number
  stepNumber: number
  description: string
  checked: boolean
  checkedAt: string | null
}

export interface PendingRoleSwitchRequest {
  requestId: number
  fromUserId: number
  toUserId: number
  currentRoleMode: string
  requestedRoleMode: string
  status: string
  createdAt: string
}

export interface OrderDetail {
  orderId: number
  coupleSpaceId: number
  creatorUserId: number
  dinerUserId: number | null
  cookUserId: number | null
  roleMode: string
  status: string
  createdAt: string
  updatedAt: string
  completedAt: string | null
  items: OrderItem[]
  shoppingItems: ShoppingItem[]
  cookingSteps: CookingStep[]
  pendingRoleSwitchRequest: PendingRoleSwitchRequest | null
}

/** POST /api/orders — 创建新订单 */
export function createOrder(data: { role_mode: string; diner_user_id?: number; cook_user_id?: number }) {
  return request<OrderDetail>({
    url: '/orders',
    method: 'POST',
    data,
  })
}

/** GET /api/orders/current — 获取当前进行中的订单 */
export function getCurrentOrder() {
  return request<OrderDetail | null>({
    url: '/orders/current',
  })
}

export interface OrderHistoryItem {
  orderId: number
  roleMode: string
  status: string
  createdAt: string
  completedAt: string | null
  items: OrderItem[]
}

/** GET /api/orders/history — 获取已完成的历史订单 */
export function getOrderHistory() {
  return request<OrderHistoryItem[]>({
    url: '/orders/history',
  })
}

/** GET /api/orders/:id — 获取订单详情 */
export function getOrderById(id: number) {
  return request<OrderDetail>({
    url: `/orders/${id}`,
  })
}

/** PATCH /api/orders/:id/items — 更新订单菜品 */
export function updateOrderItems(id: number, items: { dish_id: number; quantity: number; notes?: string }[]) {
  return request<OrderDetail>({
    url: `/orders/${id}/items`,
    method: 'PUT',
    data: { items },
  })
}

/** POST /api/orders/:id/submit — 提交订单 (draft → pending_confirm) */
export function submitOrder(id: number) {
  return request<OrderDetail>({
    url: `/orders/${id}/submit`,
    method: 'POST',
  })
}

/** POST /api/orders/:id/confirm — 确认订单 (pending_confirm → waiting_shopping) */
export function confirmOrder(id: number) {
  return request<OrderDetail>({
    url: `/orders/${id}/confirm`,
    method: 'POST',
  })
}

/** POST /api/orders/:id/start-cooking — 开始做饭 (waiting_shopping → cooking) */
export function startCooking(id: number) {
  return request<OrderDetail>({
    url: `/orders/${id}/start-cooking`,
    method: 'POST',
  })
}

/** POST /api/orders/:id/complete — 完成订单 (cooking → completed) */
export function completeOrder(id: number) {
  return request<OrderDetail>({
    url: `/orders/${id}/complete`,
    method: 'POST',
  })
}

/** POST /api/orders/:id/role-switch/request — 发起角色切换请求 */
export function requestRoleSwitch(orderId: number, data: { requested_role_mode: string; to_user_id: number }) {
  return request<{
    requestId: number
    orderId: number
    fromUserId: number
    toUserId: number
    currentRoleMode: string
    requestedRoleMode: string
    status: string
  }>({
    url: `/orders/${orderId}/role-switch/request`,
    method: 'POST',
    data,
  })
}

/** POST /api/orders/:id/role-switch/confirm — 确认角色切换 */
export function confirmRoleSwitch(orderId: number, requestId: number) {
  return request<{ requestId: number; status: string; order: OrderDetail }>({
    url: `/orders/${orderId}/role-switch/confirm`,
    method: 'POST',
    data: { request_id: requestId },
  })
}

/** POST /api/orders/:id/role-switch/reject — 拒绝角色切换 */
export function rejectRoleSwitch(orderId: number, requestId: number) {
  return request<{ requestId: number; status: string; order: OrderDetail }>({
    url: `/orders/${orderId}/role-switch/reject`,
    method: 'POST',
    data: { request_id: requestId },
  })
}
