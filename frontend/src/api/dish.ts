import { request } from './request'

export interface DishItem {
  dishId: number
  name: string
  description: string
  imageUrl: string
  category: string
  difficulty: string
  cookingTime: number
  createdBy: number
  createdAt: string
}

export interface DishDetail extends DishItem {
  steps: {
    stepId: number
    stepNumber: number
    description: string
    imageUrl: string
    durationMinutes: number
  }[]
}

/** GET /api/dishes — 获取菜品列表（可选 category 筛选） */
export function getDishes(category?: string) {
  const query: Record<string, string> = {}
  if (category && category !== '全部') {
    query.category = category
  }
  return request<DishItem[]>({
    url: '/dishes',
    data: query,
  })
}

/** GET /api/dishes/:id — 获取菜品详情（含步骤） */
export function getDishDetail(id: number) {
  return request<DishDetail>({
    url: `/dishes/${id}`,
  })
}

/** GET /api/dishes/random — 随机推荐菜品 */
export function getRandomDishes(count = 1) {
  return request<DishDetail[]>({
    url: '/dishes/random',
    data: { count },
  })
}
