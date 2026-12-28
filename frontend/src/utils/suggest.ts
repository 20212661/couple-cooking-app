import type { DishItem } from '../api/dish'
import { daysSince, today } from './time'

/** 超过这么多天没吃，就值得再推荐一次 */
const STALE_DAYS = 14

export interface Suggestion {
  dish: DishItem
  /** 推荐的理由 */
  reason: string
}

/** 每天从不同的位置开始，推荐不会天天一样，同一天里又保持稳定 */
function rotate<T>(list: T[], offset: number): T[] {
  if (list.length === 0) return list
  const start = offset % list.length
  return [...list.slice(start), ...list.slice(0, start)]
}

/** 今天吃什么：先是另一半想吃的，再是自己想吃的、很久没吃的，最后是没做过的 */
export function suggestDishes(dishes: DishItem[], userId: number): Suggestion[] {
  const wished = dishes.filter((d) => d.wishedBy?.length)
  const partnerWished = wished.filter((d) => d.wishedBy?.some((id) => id !== userId))
  const mine = wished.filter((d) => !partnerWished.includes(d))
  // 汤一般是配菜，没人点名想吃时不单独推荐
  const rest = rotate(dishes.filter((d) => !wished.includes(d) && d.category !== '汤'), today() * 7)
  const stale = rest.filter((d) => d.lastCookedAt && daysSince(d.lastCookedAt) >= STALE_DAYS)
  const fresh = rest.filter((d) => !d.lastCookedAt)

  return [
    ...partnerWished.map((dish) => ({ dish, reason: 'TA想吃' })),
    ...mine.map((dish) => ({ dish, reason: '你想吃' })),
    ...stale.map((dish) => ({ dish, reason: `${daysSince(dish.lastCookedAt as string)} 天没吃了` })),
    ...fresh.map((dish) => ({ dish, reason: '还没一起吃过' })),
  ]
}

export interface MealSet {
  title: string
  dishes: DishItem[]
}

/** 两个人刚好吃完的搭配，每天换一批 */
export function suggestMealSets(dishes: DishItem[]): MealSet[] {
  const pick = (category: string) => {
    const list = dishes.filter((d) => d.category === category)
    return rotate(list, today() * 2)
  }
  const [meat, vegetable, soup, staple] = ['荤菜', '素菜', '汤', '主食'].map(pick)
  const plans: { title: string; dishes: (DishItem | undefined)[] }[] = [
    { title: '两菜一汤', dishes: [meat[0], vegetable[0], soup[0]] },
    { title: '一碗主食配小菜', dishes: [staple[0], vegetable[1]] },
    { title: '一荤一素', dishes: [meat[1], vegetable[2]] },
  ]
  // 自己删掉一些菜之后，可能凑不齐某种搭配
  return plans.filter((plan): plan is MealSet => plan.dishes.every(Boolean))
}
