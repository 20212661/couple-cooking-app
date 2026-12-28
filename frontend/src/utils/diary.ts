import type { MealReview, OrderHistoryItem } from '../api/order'
import { resolveImageUrl } from '../api/request'
import { dishImage } from './dish'

export const RATINGS = [
  { value: 1, label: '一般般' },
  { value: 2, label: '好吃' },
  { value: 3, label: '还想再吃' },
]

export function ratingLabel(rating: number): string {
  return RATINGS.find((r) => r.value === rating)?.label ?? ''
}

/** 一餐的配图：优先用两个人拍的，没有时用菜品照片 */
export function mealImages(meal: { items: OrderHistoryItem['items']; reviews: MealReview[] }): string[] {
  const photos = meal.reviews.filter((r) => r.imageUrl).map((r) => resolveImageUrl(r.imageUrl))
  return photos.length ? photos : meal.items.map((item) => dishImage(item.dish))
}

export interface MealStats {
  /** 吃过多少种不同的菜 */
  dishes: number
  /** 各自下厨的次数，一起做的两个人都算 */
  cookedByMe: number
  cookedByPartner: number
  /** 最常吃的几道，至少吃过两次才算 */
  favorites: { dishId: number; name: string; image: string; count: number }[]
}

export function mealStats(meals: OrderHistoryItem[], userId: number): MealStats {
  const dishes = new Map<number, MealStats['favorites'][number]>()
  let cookedByMe = 0
  let cookedByPartner = 0
  for (const meal of meals) {
    if (meal.cookUserId === null || meal.cookUserId === userId) cookedByMe += 1
    if (meal.cookUserId === null || meal.cookUserId !== userId) cookedByPartner += 1
    for (const { dishId, dish } of meal.items) {
      const entry = dishes.get(dishId)
      if (entry) entry.count += 1
      else dishes.set(dishId, { dishId, name: dish.name, image: dishImage(dish), count: 1 })
    }
  }
  return {
    dishes: dishes.size,
    cookedByMe,
    cookedByPartner,
    favorites: [...dishes.values()].filter((d) => d.count > 1).sort((a, b) => b.count - a.count).slice(0, 3),
  }
}
