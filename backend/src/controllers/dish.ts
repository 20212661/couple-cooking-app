import type { Request, Response } from 'express';
import { getDb } from '../db';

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

/**
 * GET /api/dishes
 * List dishes for the current couple space, with optional category filter.
 */
export function listDishes(req: Request, res: Response): void {
  const coupleSpaceId = req.coupleSpaceId;
  if (!coupleSpaceId) {
    res.status(400).json({ success: false, message: '缺少情侣空间信息' });
    return;
  }

  const db = getDb();
  const { category } = req.query as { category?: string };

  let dishes: DishRow[];
  if (category) {
    dishes = db.prepare(
      'SELECT * FROM dishes WHERE couple_space_id = ? AND category = ? ORDER BY created_at DESC'
    ).all(coupleSpaceId, category) as DishRow[];
  } else {
    dishes = db.prepare(
      'SELECT * FROM dishes WHERE couple_space_id = ? ORDER BY created_at DESC'
    ).all(coupleSpaceId) as DishRow[];
  }

  res.json({
    success: true,
    data: dishes.map((d) => ({
      dishId: d.dish_id,
      name: d.name,
      description: d.description,
      imageUrl: d.image_url,
      category: d.category,
      difficulty: d.difficulty,
      cookingTime: d.cooking_time,
      createdBy: d.created_by,
      createdAt: d.created_at,
    })),
  });
}

/**
 * GET /api/dishes/:id
 * Get dish detail with cooking steps.
 */
export function getDishDetail(req: Request, res: Response): void {
  const coupleSpaceId = req.coupleSpaceId;
  if (!coupleSpaceId) {
    res.status(400).json({ success: false, message: '缺少情侣空间信息' });
    return;
  }

  const dishId = Number(req.params.id);
  if (!dishId) {
    res.status(400).json({ success: false, message: '无效的菜品 ID' });
    return;
  }

  const db = getDb();

  const dish = db.prepare(
    'SELECT * FROM dishes WHERE dish_id = ? AND couple_space_id = ?'
  ).get(dishId, coupleSpaceId) as DishRow | undefined;

  if (!dish) {
    res.status(404).json({ success: false, message: '菜品不存在' });
    return;
  }

  const steps = db.prepare(
    'SELECT * FROM dish_steps WHERE dish_id = ? ORDER BY step_number ASC'
  ).all(dishId) as DishStepRow[];

  res.json({
    success: true,
    data: {
      dishId: dish.dish_id,
      name: dish.name,
      description: dish.description,
      imageUrl: dish.image_url,
      category: dish.category,
      difficulty: dish.difficulty,
      cookingTime: dish.cooking_time,
      createdBy: dish.created_by,
      createdAt: dish.created_at,
      steps: steps.map((s) => ({
        stepId: s.step_id,
        stepNumber: s.step_number,
        description: s.description,
        imageUrl: s.image_url,
        durationMinutes: s.duration_minutes,
      })),
    },
  });
}
