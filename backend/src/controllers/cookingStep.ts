import type { Request, Response } from 'express';
import { getDb } from '../db';
import { findOrder } from '../models/order';
import { HttpError, parseIdParam, requireCoupleSpace, sendData } from '../utils/http';

interface CookingStepRow {
  step_id: number;
  order_id: number;
  dish_id: number;
  step_number: number;
  description: string;
  checked: number;
  checked_at: string | null;
}

function toCookingStep(step: CookingStepRow) {
  return {
    stepId: step.step_id,
    stepNumber: step.step_number,
    description: step.description,
    checked: step.checked === 1,
    checkedAt: step.checked_at,
  };
}

/**
 * GET /api/orders/:id/cooking-steps
 * Return all cooking steps for an order, grouped by dish, sorted by step_number.
 */
export function getCookingSteps(req: Request, res: Response): void {
  const { coupleSpaceId } = requireCoupleSpace(req);
  const db = getDb();
  const order = findOrder(db, parseIdParam(req, '订单'), coupleSpaceId);

  const steps = db.prepare(
    `SELECT cs.*, d.name AS dish_name
     FROM order_cooking_steps cs
     JOIN dishes d ON cs.dish_id = d.dish_id
     WHERE cs.order_id = ?
     ORDER BY cs.dish_id, cs.step_number`
  ).all(order.order_id) as (CookingStepRow & { dish_name: string })[];

  const dishes = new Map<
    number,
    { dishId: number; dishName: string; steps: ReturnType<typeof toCookingStep>[] }
  >();
  for (const step of steps) {
    let group = dishes.get(step.dish_id);
    if (!group) {
      group = { dishId: step.dish_id, dishName: step.dish_name, steps: [] };
      dishes.set(step.dish_id, group);
    }
    group.steps.push(toCookingStep(step));
  }

  const completed = steps.filter((s) => s.checked === 1).length;
  sendData(res, {
    orderId: order.order_id,
    status: order.status,
    progress: {
      total: steps.length,
      completed,
      allDone: steps.length > 0 && completed === steps.length,
    },
    dishes: [...dishes.values()],
  });
}

/**
 * PUT|PATCH /api/cooking-steps/:id/check
 * Check/uncheck a cooking step. Records checked_at when checking.
 * 全部勾选后不会自动完成订单，而是通过 allStepsDone / hint 提示用户手动完成。
 * Body: { checked: boolean }
 */
export function checkCookingStep(req: Request, res: Response): void {
  const { coupleSpaceId } = requireCoupleSpace(req);
  const stepId = parseIdParam(req, '步骤');

  const { checked } = req.body as { checked?: unknown };
  if (typeof checked !== 'boolean') throw new HttpError(400, 'checked 必须为布尔值');

  const db = getDb();
  const found = db.prepare(
    `SELECT o.order_id, o.status FROM order_cooking_steps cs
     JOIN orders o ON cs.order_id = o.order_id
     WHERE cs.step_id = ? AND o.couple_space_id = ?`
  ).get(stepId, coupleSpaceId) as { order_id: number; status: string } | undefined;

  if (!found) throw new HttpError(404, '烹饪步骤不存在');
  if (found.status !== 'cooking') throw new HttpError(400, '只有烹饪中的订单可以勾选步骤');

  const step = db.prepare(
    `UPDATE order_cooking_steps
     SET checked = ?, checked_at = ${checked ? "datetime('now')" : 'NULL'}
     WHERE step_id = ? RETURNING *`
  ).get(checked ? 1 : 0, stepId) as CookingStepRow;

  const allStepsDone = checked && !db.prepare(
    'SELECT 1 FROM order_cooking_steps WHERE order_id = ? AND checked = 0'
  ).get(found.order_id);

  sendData(res, {
    ...toCookingStep(step),
    orderId: step.order_id,
    dishId: step.dish_id,
    allStepsDone,
    hint: allStepsDone ? '所有步骤已完成，可以标记订单为完成' : undefined,
  });
}
