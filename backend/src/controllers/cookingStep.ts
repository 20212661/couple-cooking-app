import type Database from 'better-sqlite3';
import type { Request, Response } from 'express';
import { getDb } from '../db';
import { parseClaimed, requireActiveOrder, setClaim } from '../models/claim';
import { findOrder, type OrderRow, type OrderStatus } from '../models/order';
import { HttpError, parseIdParam, requireCoupleSpace, requireUserId, sendData } from '../utils/http';

interface CookingStepRow {
  step_id: number;
  order_id: number;
  dish_id: number;
  step_number: number;
  description: string;
  checked: number;
  checked_at: string | null;
  assignee_user_id: number | null;
}

function toCookingStep(step: CookingStepRow) {
  return {
    stepId: step.step_id,
    stepNumber: step.step_number,
    description: step.description,
    checked: step.checked === 1,
    checkedAt: step.checked_at,
    assigneeUserId: step.assignee_user_id,
  };
}

/** 取 :id 对应的步骤，并校验它属于当前情侣空间 */
function findCookingStep(req: Request): CookingStepRow & { order_status: OrderStatus } {
  const { coupleSpaceId } = requireCoupleSpace(req);
  const step = getDb().prepare(
    `SELECT cs.*, o.status AS order_status FROM order_cooking_steps cs
     JOIN orders o ON cs.order_id = o.order_id
     WHERE cs.step_id = ? AND o.couple_space_id = ?`
  ).get(parseIdParam(req, '步骤'), coupleSpaceId) as
    | (CookingStepRow & { order_status: OrderStatus })
    | undefined;
  if (!step) throw new HttpError(404, '烹饪步骤不存在');
  return step;
}

/** 订单的全部步骤，按菜品分组 */
function buildCookingSteps(db: Database.Database, order: OrderRow) {
  const steps = db.prepare(
    `SELECT cs.*, d.name AS dish_name, d.image_url AS dish_image_url, d.category AS dish_category
     FROM order_cooking_steps cs
     JOIN dishes d ON cs.dish_id = d.dish_id
     WHERE cs.order_id = ?
     ORDER BY cs.dish_id, cs.step_number`
  ).all(order.order_id) as (CookingStepRow & {
    dish_name: string;
    dish_image_url: string;
    dish_category: string;
  })[];

  const dishes = new Map<
    number,
    {
      dishId: number;
      dishName: string;
      imageUrl: string;
      category: string;
      steps: ReturnType<typeof toCookingStep>[];
    }
  >();
  for (const step of steps) {
    let group = dishes.get(step.dish_id);
    if (!group) {
      group = {
        dishId: step.dish_id,
        dishName: step.dish_name,
        imageUrl: step.dish_image_url,
        category: step.dish_category,
        steps: [],
      };
      dishes.set(step.dish_id, group);
    }
    group.steps.push(toCookingStep(step));
  }

  const completed = steps.filter((s) => s.checked === 1).length;
  return {
    orderId: order.order_id,
    status: order.status,
    progress: {
      total: steps.length,
      completed,
      allDone: steps.length > 0 && completed === steps.length,
    },
    dishes: [...dishes.values()],
  };
}

/**
 * GET /api/orders/:id/cooking-steps
 * Return all cooking steps for an order, grouped by dish, sorted by step_number.
 */
export function getCookingSteps(req: Request, res: Response): void {
  const { coupleSpaceId } = requireCoupleSpace(req);
  const db = getDb();
  sendData(res, buildCookingSteps(db, findOrder(db, parseIdParam(req, '订单'), coupleSpaceId)));
}

/**
 * PUT /api/orders/:id/cooking-steps/claim
 * 认领一整道菜：还没做、也没有人认领的步骤都归当前用户，另一半已认领的不变。
 * Body: { dish_id: number }
 */
export function claimDishSteps(req: Request, res: Response): void {
  const { coupleSpaceId } = requireCoupleSpace(req);
  const userId = requireUserId(req);
  const { dish_id: dishId } = (req.body ?? {}) as { dish_id?: unknown };
  if (!Number.isInteger(dishId)) throw new HttpError(400, '无效的菜品ID');

  const db = getDb();
  const order = findOrder(db, parseIdParam(req, '订单'), coupleSpaceId);
  requireActiveOrder(order.status);
  db.prepare(
    `UPDATE order_cooking_steps SET assignee_user_id = ?
     WHERE order_id = ? AND dish_id = ? AND checked = 0 AND assignee_user_id IS NULL`
  ).run(userId, order.order_id, dishId);
  sendData(res, buildCookingSteps(db, order));
}

/**
 * PUT /api/cooking-steps/:id/claim
 * 认领或取消认领一个步骤。
 * Body: { claimed: boolean }
 */
export function claimCookingStep(req: Request, res: Response): void {
  const userId = requireUserId(req);
  const claimed = parseClaimed(req);
  const step = findCookingStep(req);
  requireActiveOrder(step.order_status);
  setClaim(getDb(), 'cookingStep', step.step_id, userId, claimed);
  sendData(res, { ...toCookingStep(step), assigneeUserId: claimed ? userId : null });
}

/**
 * PUT|PATCH /api/cooking-steps/:id/check
 * Check/uncheck a cooking step. Records checked_at when checking.
 * 全部勾选后不会自动完成订单，而是通过 allStepsDone / hint 提示用户手动完成。
 * Body: { checked: boolean }
 */
export function checkCookingStep(req: Request, res: Response): void {
  const { checked } = req.body as { checked?: unknown };
  if (typeof checked !== 'boolean') throw new HttpError(400, 'checked 必须为布尔值');

  const found = findCookingStep(req);
  if (found.order_status !== 'cooking') throw new HttpError(400, '只有烹饪中的订单可以勾选步骤');

  const db = getDb();
  const step = db.prepare(
    `UPDATE order_cooking_steps
     SET checked = ?, checked_at = ${checked ? "datetime('now')" : 'NULL'}
     WHERE step_id = ? RETURNING *`
  ).get(checked ? 1 : 0, found.step_id) as CookingStepRow;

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
