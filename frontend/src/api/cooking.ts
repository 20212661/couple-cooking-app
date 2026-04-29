import { request } from './request'

export interface CookingStepData {
  stepId: number
  stepNumber: number
  description: string
  checked: boolean
  checkedAt: string | null
}

export interface DishStepsGroup {
  dishId: number
  dishName: string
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

export interface CheckStepResponse {
  stepId: number
  orderId: number
  dishId: number
  stepNumber: number
  description: string
  checked: boolean
  checkedAt: string | null
  allStepsDone: boolean
  hint?: string
}

/** GET /api/orders/:id/cooking-steps — 获取烹饪步骤 */
export function getCookingSteps(orderId: number) {
  return request<CookingStepsResponse>({
    url: `/orders/${orderId}/cooking-steps`,
  })
}

/** PATCH /api/cooking-steps/:id/check — 勾选/取消勾选步骤 */
export function checkCookingStep(stepId: number, checked: boolean) {
  return request<CheckStepResponse>({
    url: `/cooking-steps/${stepId}/check`,
    method: 'PUT',
    data: { checked },
  })
}
