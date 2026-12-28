import { resolveImageUrl } from '../api/request'

export const DISH_CATEGORIES = ['荤菜', '素菜', '汤', '主食']
export const DIFFICULTIES = ['简单', '中等', '困难']

/** 菜品的一行简介，例如「简单 · 15 分钟」 */
export function dishMeta(dish: { difficulty: string; cookingTime: number }): string {
  return [dish.difficulty, dish.cookingTime ? `${dish.cookingTime} 分钟` : ''].filter(Boolean).join(' · ')
}

/** 菜品照片地址，没有照片时用占位图 */
export function dishImage(dish: { imageUrl: string }): string {
  return dish.imageUrl ? resolveImageUrl(dish.imageUrl) : '/static/dish/empty.png'
}

/** 署名是 CC BY 2.0 的要求，换掉后端 assets/dishes 里的照片时要一起改 */
export const PHOTO_CREDITS = [
  '清炒西兰花：Teresa DownUnder',
  '番茄蛋花汤：othree',
  '紫菜蛋花汤：NanakoT',
  '蛋炒饭：chomjong',
  '以上来自 Flickr，CC BY 2.0，有裁剪和调色',
  '其余照片：HowToCook 项目',
].join('\n')
