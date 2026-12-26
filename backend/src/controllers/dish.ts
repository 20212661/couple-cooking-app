import type { Request, Response } from 'express';
import { getDb } from '../db';
import { HttpError, parseIdParam, requireCoupleSpace, sendData } from '../utils/http';

interface DishRow {
  dish_id: number;
  couple_space_id: number;
  name: string;
  description: string;
  image_url: string;
  category: string;
  difficulty: string;
  cooking_time: number;
  created_by: number;
  created_at: string;
}

interface DishStepRow {
  step_id: number;
  dish_id: number;
  step_number: number;
  description: string;
  image_url: string;
  duration_minutes: number;
}

function toDish(d: DishRow) {
  return {
    dishId: d.dish_id,
    name: d.name,
    description: d.description,
    imageUrl: d.image_url,
    category: d.category,
    difficulty: d.difficulty,
    cookingTime: d.cooking_time,
    createdBy: d.created_by,
    createdAt: d.created_at,
  };
}

function toDishStep(s: DishStepRow) {
  return {
    stepId: s.step_id,
    stepNumber: s.step_number,
    description: s.description,
    imageUrl: s.image_url,
    durationMinutes: s.duration_minutes,
  };
}

/**
 * GET /api/dishes
 * List dishes for the current couple space, with optional category filter.
 */
export function listDishes(req: Request, res: Response): void {
  const { coupleSpaceId } = requireCoupleSpace(req);
  const { category } = req.query;

  const filterByCategory = typeof category === 'string' && category !== '';
  const dishes = getDb().prepare(
    `SELECT * FROM dishes WHERE couple_space_id = ? ${filterByCategory ? 'AND category = ?' : ''}
     ORDER BY created_at DESC, dish_id ASC`
  ).all(...(filterByCategory ? [coupleSpaceId, category] : [coupleSpaceId])) as DishRow[];

  sendData(res, dishes.map(toDish));
}

/**
 * GET /api/dishes/random
 * Randomly return one or more dishes with steps.
 * Query params: count (default 1, max 5)
 */
export function getRandomDishes(req: Request, res: Response): void {
  const { coupleSpaceId } = requireCoupleSpace(req);
  const count = Math.min(Math.max(Math.trunc(Number(req.query.count)) || 1, 1), 5);

  const db = getDb();
  const dishes = db.prepare(
    'SELECT * FROM dishes WHERE couple_space_id = ? ORDER BY RANDOM() LIMIT ?'
  ).all(coupleSpaceId, count) as DishRow[];

  // 最多 5 道菜，逐个走索引查询即可
  const stepsOfDish = db.prepare('SELECT * FROM dish_steps WHERE dish_id = ? ORDER BY step_number');
  sendData(res, dishes.map((d) => ({
    ...toDish(d),
    steps: (stepsOfDish.all(d.dish_id) as DishStepRow[]).map(toDishStep),
  })));
}

/**
 * GET /api/dishes/:id
 * Get dish detail with cooking steps.
 */
export function getDishDetail(req: Request, res: Response): void {
  const { coupleSpaceId } = requireCoupleSpace(req);
  const dishId = parseIdParam(req, '菜品');

  const db = getDb();
  const dish = db.prepare(
    'SELECT * FROM dishes WHERE dish_id = ? AND couple_space_id = ?'
  ).get(dishId, coupleSpaceId) as DishRow | undefined;
  if (!dish) throw new HttpError(404, '菜品不存在');

  const steps = db.prepare(
    'SELECT * FROM dish_steps WHERE dish_id = ? ORDER BY step_number'
  ).all(dishId) as DishStepRow[];

  sendData(res, { ...toDish(dish), steps: steps.map(toDishStep) });
}
