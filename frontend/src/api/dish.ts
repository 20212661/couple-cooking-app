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
  /** 吃过几次，只有菜品列表会返回 */
  cookedCount?: number
}

export interface DishIngredient {
  name: string
  /** 自由文本，例如「2个」「适量」 */
  amount: string
}

export interface DishDetail extends DishItem {
  ingredients: DishIngredient[]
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

export interface DishInput {
  name: string
  description: string
  /** uploadImage 返回的相对路径，空字符串表示没有图片 */
  imageUrl: string
  category: string
  difficulty: string
  cookingTime: number
  ingredients: DishIngredient[]
  steps: { description: string; durationMinutes: number }[]
}

/** POST /api/dishes — 新增菜品 */
export function createDish(data: DishInput) {
  return request<DishDetail>({ url: '/dishes', method: 'POST', data: { ...data } })
}

/** PUT /api/dishes/:id — 修改菜品（食材和步骤整体替换） */
export function updateDish(id: number, data: DishInput) {
  return request<DishDetail>({ url: `/dishes/${id}`, method: 'PUT', data: { ...data } })
}

/** DELETE /api/dishes/:id — 删除菜品，历史订单不受影响 */
export function deleteDish(id: number) {
  return request<{ dishId: number }>({ url: `/dishes/${id}`, method: 'DELETE' })
}

/** GET /api/dishes/random — 随机推荐菜品 */
export function getRandomDishes(count = 1) {
  return request<DishItem[]>({
    url: '/dishes/random',
    data: { count },
  })
}
