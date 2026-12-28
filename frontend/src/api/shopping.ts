import { request } from './request'

export interface ShoppingItemData {
  itemId: number
  orderId: number
  name: string
  checked: boolean
  createdAt: string
  /** 认领的人，null 表示还没有人认领 */
  assigneeUserId: number | null
}

/** GET /api/orders/:id/shopping-list — 获取购物清单 */
export function getShoppingList(orderId: number) {
  return request<ShoppingItemData[]>({
    url: `/orders/${orderId}/shopping-list`,
  })
}

/** POST /api/orders/:id/shopping-items — 添加购物项 */
export function addShoppingItem(orderId: number, name: string) {
  return request<ShoppingItemData>({
    url: `/orders/${orderId}/shopping-items`,
    method: 'POST',
    data: { name },
  })
}

/** PUT /api/shopping-items/:id/check — 勾选/取消勾选 */
export function checkShoppingItem(itemId: number, checked: boolean) {
  return request<ShoppingItemData>({
    url: `/shopping-items/${itemId}/check`,
    method: 'PUT',
    data: { checked },
  })
}

/** PUT /api/shopping-items/:id/claim — 认领/取消认领 */
export function claimShoppingItem(itemId: number, claimed: boolean) {
  return request<ShoppingItemData>({
    url: `/shopping-items/${itemId}/claim`,
    method: 'PUT',
    data: { claimed },
  })
}

/** PUT /api/shopping-items/:id — 修改购物项名称 */
export function updateShoppingItem(itemId: number, name: string) {
  return request<ShoppingItemData>({
    url: `/shopping-items/${itemId}`,
    method: 'PUT',
    data: { name },
  })
}

/** DELETE /api/shopping-items/:id — 删除购物项 */
export function deleteShoppingItem(itemId: number) {
  return request<{ itemId: number }>({
    url: `/shopping-items/${itemId}`,
    method: 'DELETE',
  })
}
