import type { Request } from 'express';
import type Database from 'better-sqlite3';
import type { OrderStatus } from './order';
import { HttpError, requireCoupleSpace, requireUserId } from '../utils/http';

const TARGETS = {
  shoppingItem: { table: 'shopping_items', key: 'item_id' },
  cookingStep: { table: 'order_cooking_steps', key: 'step_id' },
} as const;

/** 解析请求体 { assignee: 'me' | 'partner' | null }，返回负责人的用户 ID，null 表示取消分工 */
export function parseAssignee(req: Request): number | null {
  const { assignee } = (req.body ?? {}) as { assignee?: unknown };
  if (assignee === null) return null;
  if (assignee === 'me') return requireUserId(req);
  if (assignee === 'partner') {
    const { partnerId } = requireCoupleSpace(req);
    if (partnerId === null) throw new HttpError(400, '另一半还没有加入，不能派给TA');
    return partnerId;
  }
  throw new HttpError(400, "assignee 必须为 'me'、'partner' 或 null");
}

export function requireActiveOrder(status: OrderStatus): void {
  if (status === 'completed' || status === 'cancelled') {
    throw new HttpError(400, '订单已结束，不能再改分工');
  }
}

/**
 * 认领、派给另一半或取消分工，返回更新后的任务。
 * 对方自己认领的只能由对方改；自己派出去的可以收回。
 */
export function setAssignee<Row>(
  db: Database.Database,
  target: keyof typeof TARGETS,
  id: number,
  userId: number,
  assigneeId: number | null,
): Row {
  const { table, key } = TARGETS[target];
  const row = db.prepare(
    `UPDATE ${table} SET assignee_user_id = @assigneeId, assigned_by_user_id = @assignedBy
     WHERE ${key} = @id
       AND (assignee_user_id IS NULL OR assignee_user_id = @userId OR assigned_by_user_id = @userId)
     RETURNING *`
  ).get({ id, userId, assigneeId, assignedBy: assigneeId === null ? null : userId }) as Row | undefined;
  if (!row) throw new HttpError(409, '另一半已经认领了');
  return row;
}

/** 把订单里还没做、也没人负责的任务一次分给一个人；传入 dishId 时只分这道菜的步骤 */
export function assignRest(
  db: Database.Database,
  target: keyof typeof TARGETS,
  orderId: number,
  userId: number,
  assigneeId: number | null,
  dishId?: number,
): void {
  if (assigneeId === null) throw new HttpError(400, "assignee 必须为 'me' 或 'partner'");
  db.prepare(
    `UPDATE ${TARGETS[target].table} SET assignee_user_id = @assigneeId, assigned_by_user_id = @userId
     WHERE order_id = @orderId AND checked = 0 AND assignee_user_id IS NULL
       ${dishId === undefined ? '' : 'AND dish_id = @dishId'}`
  ).run({ orderId, userId, assigneeId, ...(dishId === undefined ? {} : { dishId }) });
}
