import { request } from './request'

export interface CookingStepData {
  stepId: number
  stepNumber: number
  description: string
  checked: boolean
  checkedAt: string | null
  /** 认领的人，null 表示还没有人认领 */
  assigneeUserId: number | null
}

export interface DishStepsGroup {
  dishId: number
  dishName: string
  imageUrl: string
  category: string
  steps: CookingStepData[]
}

export interface CookingStepsResponse {
  orderId: number
  status: string
  progress: {
    total: number
    completed: number
    allDone: boolean
  }
  dishes: DishStepsGroup[]
}

export interface CheckStepResponse extends CookingStepData {
  orderId: number
  dishId: number
  allStepsDone: boolean
  hint?: string
}

/** GET /api/orders/:id/cooking-steps — 获取烹饪步骤 */
export function getCookingSteps(orderId: number) {
  return request<CookingStepsResponse>({
    url: `/orders/${orderId}/cooking-steps`,
  })
}

/** PUT /api/cooking-steps/:id/check — 勾选/取消勾选步骤 */
export function checkCookingStep(stepId: number, checked: boolean) {
  return request<CheckStepResponse>({
    url: `/cooking-steps/${stepId}/check`,
    method: 'PUT',
    data: { checked },
  })
}

/** PUT /api/cooking-steps/:id/claim — 认领/取消认领步骤 */
export function claimCookingStep(stepId: number, claimed: boolean) {
  return request<CookingStepData>({
    url: `/cooking-steps/${stepId}/claim`,
    method: 'PUT',
    data: { claimed },
  })
}

/** PUT /api/orders/:id/cooking-steps/claim — 认领一道菜里剩下的步骤 */
export function claimDishSteps(orderId: number, dishId: number) {
  return request<CookingStepsResponse>({
    url: `/orders/${orderId}/cooking-steps/claim`,
    method: 'PUT',
    data: { dish_id: dishId },
  })
}
