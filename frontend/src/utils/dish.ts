import { resolveImageUrl } from '../api/request'

export const DISH_CATEGORIES = ['荤菜', '素菜', '汤', '主食']
export const DIFFICULTIES = ['简单', '中等', '困难']

/** 菜品的一行简介，例如「简单 · 15 分钟」 */
export function dishMeta(dish: { difficulty: string; cookingTime: number }): string {
  return [dish.difficulty, dish.cookingTime ? `${dish.cookingTime} 分钟` : ''].filter(Boolean).join(' · ')
}

/** 默认菜品的照片，来源见 PHOTO_CREDITS */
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

/** 菜品图片地址：优先用上传的照片，其次是默认菜品的照片，都没有时用占位图 */
export function dishImage(dish: { name: string; imageUrl: string }): string {
  if (dish.imageUrl) return resolveImageUrl(dish.imageUrl)
  const photo = DEFAULT_IMAGES[dish.name]
  return photo ? `/static/dish/${photo}.jpg` : '/static/dish/empty.png'
}

/** 署名是 CC BY 2.0 的要求，换照片时要一起改 */
export const PHOTO_CREDITS = [
  '清炒西兰花：Teresa DownUnder',
  '番茄蛋花汤：othree',
  '紫菜蛋花汤：NanakoT',
  '蛋炒饭：chomjong',
  '以上来自 Flickr，CC BY 2.0，有裁剪',
  '其余照片：HowToCook 项目',
].join('\n')
