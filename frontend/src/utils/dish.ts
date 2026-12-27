export const DISH_CATEGORIES = ['荤菜', '素菜', '汤', '主食']
export const DIFFICULTIES = ['简单', '中等', '困难']

/** 列表筛选用，「全部」不对应具体分类 */
export const CATEGORY_TABS = ['全部', ...DISH_CATEGORIES]

/** 菜品的一行简介，例如「简单 · 15 分钟」 */
export function dishMeta(dish: { difficulty: string; cookingTime: number }): string {
  return [dish.difficulty, dish.cookingTime ? `${dish.cookingTime} 分钟` : ''].filter(Boolean).join(' · ')
}
