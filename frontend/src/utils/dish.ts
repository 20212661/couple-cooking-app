import { resolveImageUrl } from '../api/request'

export const DISH_CATEGORIES = ['荤菜', '素菜', '汤', '主食']
export const DIFFICULTIES = ['简单', '中等', '困难']

/** 菜品的一行简介，例如「简单 · 15 分钟」 */
export function dishMeta(dish: { difficulty: string; cookingTime: number }): string {
  return [dish.difficulty, dish.cookingTime ? `${dish.cookingTime} 分钟` : ''].filter(Boolean).join(' · ')
}

/** 默认菜品的配图 */
const DEFAULT_IMAGES: Record<string, string> = {
  番茄炒蛋: 'tomato-egg',
  红烧排骨: 'ribs',
  清炒西兰花: 'broccoli',
  番茄蛋花汤: 'tomato-soup',
  宫保鸡丁: 'kungpao',
  蒜蓉空心菜: 'greens',
  紫菜蛋花汤: 'seaweed-soup',
  蛋炒饭: 'fried-rice',
}

const CATEGORY_IMAGES: Record<string, string> = {
  荤菜: 'meat',
  素菜: 'veg',
  汤: 'soup',
  主食: 'staple',
}

/** 菜品图片地址：优先用上传的照片，没有时用默认配图 */
export function dishImage(dish: { name: string; imageUrl: string; category: string }): string {
  if (dish.imageUrl) return resolveImageUrl(dish.imageUrl)
  return `/static/dish/${DEFAULT_IMAGES[dish.name] ?? CATEGORY_IMAGES[dish.category] ?? 'meat'}.jpg`
}
