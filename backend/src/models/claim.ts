import type { Request } from 'express';
import type Database from 'better-sqlite3';
import type { OrderStatus } from './order';
import { HttpError } from '../utils/http';

const TARGETS = {
  shoppingItem: { table: 'shopping_items', key: 'item_id' },
  cookingStep: { table: 'order_cooking_steps', key: 'step_id' },
} as const;

/** 解析请求体 { claimed: boolean } */
export function parseClaimed(req: Request): boolean {
  const { claimed } = (req.body ?? {}) as { claimed?: unknown };
  if (typeof claimed !== 'boolean') throw new HttpError(400, 'claimed 必须为布尔值');
  return claimed;
}

export function requireActiveOrder(status: OrderStatus): void {
  if (status === 'completed' || status === 'cancelled') {
    throw new HttpError(400, '订单已结束，不能再认领');
  }
}

/** 认领或取消认领一项任务；对方认领的只能由对方取消 */
export function setClaim(
  db: Database.Database,
  target: keyof typeof TARGETS,
  id: number,
  userId: number,
  claimed: boolean,
): void {
  const { table, key } = TARGETS[target];
  const { changes } = db.prepare(
    `UPDATE ${table} SET assignee_user_id = ?
     WHERE ${key} = ? AND (assignee_user_id IS NULL OR assignee_user_id = ?)`
  ).run(claimed ? userId : null, id, userId);
  if (changes === 0) throw new HttpError(409, '另一半已经认领了');
}
