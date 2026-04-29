import type { Request, Response } from 'express';
import { getDb } from '../db';

interface CookingStepRow {
  step_id: number;
  order_id: number;
  dish_id: number;
  step_number: number;
  description: string;
  checked: number;
  checked_at: string | null;
}

interface OrderRow {
  order_id: number;
  couple_space_id: number;
  status: string;
}

/**
 * GET /api/orders/:id/cooking-steps
 * Return all cooking steps for an order, grouped by dish, sorted by step_number.
 */
export function getCookingSteps(req: Request, res: Response): void {
  const coupleSpaceId = req.coupleSpaceId;
  if (!coupleSpaceId) {
    res.status(400).json({ success: false, message: '缺少情侣空间信息' });
    return;
  }

  const orderId = Number(req.params.id);
  if (!orderId || !Number.isInteger(orderId)) {
    res.status(400).json({ success: false, message: '无效的订单 ID' });
    return;
  }

  const db = getDb();

  const order = db.prepare(
    'SELECT * FROM orders WHERE order_id = ? AND couple_space_id = ?'
  ).get(orderId, coupleSpaceId) as OrderRow | undefined;

  if (!order) {
    res.status(404).json({ success: false, message: '订单不存在' });
    return;
  }

  // Fetch cooking steps with dish names
  const steps = db.prepare(
    `SELECT cs.*, d.name as dish_name
     FROM order_cooking_steps cs
     JOIN dishes d ON cs.dish_id = d.dish_id
     WHERE cs.order_id = ?
     ORDER BY cs.dish_id, cs.step_number`
  ).all(orderId) as (CookingStepRow & { dish_name: string })[];

  // Group by dish
  const dishMap = new Map<number, { dishId: number; dishName: string; steps: CookingStepRow[] }>();
  for (const step of steps) {
    let group = dishMap.get(step.dish_id);
    if (!group) {
      group = { dishId: step.dish_id, dishName: step.dish_name, steps: [] };
      dishMap.set(step.dish_id, group);
    }
    group.steps.push(step);
  }

  const dishes = [...dishMap.values()];

  // Calculate progress
  const totalSteps = steps.length;
  const completedSteps = steps.filter((s) => s.checked === 1).length;

  res.json({
    success: true,
    data: {
      orderId,
      status: order.status,
      progress: {
        total: totalSteps,
        completed: completedSteps,
        allDone: totalSteps > 0 && completedSteps === totalSteps,
      },
      dishes: dishes.map((d) => ({
        dishId: d.dishId,
        dishName: d.dishName,
        steps: d.steps.map((s) => ({
          stepId: s.step_id,
          stepNumber: s.step_number,
          description: s.description,
          checked: s.checked === 1,
          checkedAt: s.checked_at,
        })),
      })),
    },
  });
}

/**
 * PATCH /api/cooking-steps/:id/check
 * Check/uncheck a cooking step. Records checked_at when checking.
 * When all steps of the order are checked, auto-completes the order.
 * Body: { checked: boolean }
 */
export function checkCookingStep(req: Request, res: Response): void {
  const coupleSpaceId = req.coupleSpaceId;
  if (!coupleSpaceId) {
    res.status(400).json({ success: false, message: '缺少情侣空间信息' });
    return;
  }

  const stepId = Number(req.params.id);
  if (!stepId || !Number.isInteger(stepId)) {
    res.status(400).json({ success: false, message: '无效的步骤 ID' });
    return;
  }

  const { checked } = req.body as { checked?: boolean };
  if (typeof checked !== 'boolean') {
    res.status(400).json({ success: false, message: 'checked 必须为布尔值' });
    return;
  }

  const db = getDb();

  // Validate step belongs to an order in this couple space
  const step = db.prepare(
    `SELECT cs.* FROM order_cooking_steps cs
     JOIN orders o ON cs.order_id = o.order_id
     WHERE cs.step_id = ? AND o.couple_space_id = ?`
  ).get(stepId, coupleSpaceId) as CookingStepRow | undefined;

  if (!step) {
    res.status(404).json({ success: false, message: '烹饪步骤不存在' });
    return;
  }

  // Verify order is in cooking status
  const order = db.prepare(
    'SELECT * FROM orders WHERE order_id = ?'
  ).get(step.order_id) as OrderRow;

  if (order.status !== 'cooking') {
    res.status(400).json({ success: false, message: '只有烹饪中的订单可以勾选步骤' });
    return;
  }

  if (checked) {
    db.prepare(
      "UPDATE order_cooking_steps SET checked = 1, checked_at = datetime('now') WHERE step_id = ?"
    ).run(stepId);
  } else {
    db.prepare(
      'UPDATE order_cooking_steps SET checked = 0, checked_at = NULL WHERE step_id = ?'
    ).run(stepId);
  }

  // Check if all steps for this order are now complete
  let allDone = false;
  if (checked) {
    const totalSteps = db.prepare(
      'SELECT COUNT(*) as count FROM order_cooking_steps WHERE order_id = ?'
    ).get(step.order_id) as { count: number };

    const completedSteps = db.prepare(
      "SELECT COUNT(*) as count FROM order_cooking_steps WHERE order_id = ? AND checked = 1"
    ).get(step.order_id) as { count: number };

    allDone = totalSteps.count > 0 && completedSteps.count === totalSteps.count;
  }

  const updatedStep = db.prepare(
    'SELECT * FROM order_cooking_steps WHERE step_id = ?'
  ).get(stepId) as CookingStepRow;

  res.json({
    success: true,
    data: {
      stepId: updatedStep.step_id,
      orderId: updatedStep.order_id,
      dishId: updatedStep.dish_id,
      stepNumber: updatedStep.step_number,
      description: updatedStep.description,
      checked: updatedStep.checked === 1,
      checkedAt: updatedStep.checked_at,
      allStepsDone: allDone,
      hint: allDone ? '所有步骤已完成，可以标记订单为完成' : undefined,
    },
  });
}
