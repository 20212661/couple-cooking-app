import type { Request, Response } from 'express';
import { getDb } from '../db';

interface OrderRow {
  order_id: number;
  couple_space_id: number;
  creator_user_id: number;
  diner_user_id: number | null;
  cook_user_id: number | null;
  role_mode: string;
  status: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

interface OrderItemRow {
  item_id: number;
  order_id: number;
  dish_id: number;
  quantity: number;
  notes: string;
}

interface ShoppingItemRow {
  item_id: number;
  order_id: number;
  name: string;
  checked: number;
  created_at: string;
}

const VALID_ROLE_MODES = [
  'self_order_partner_cook',
  'partner_order_self_cook',
  'together',
  'self_order_self_cook',
] as const;

const INCOMPLETE_STATUSES = ['draft', 'pending_confirm', 'waiting_shopping', 'cooking'];

/**
 * POST /api/orders
 * Create a new order in draft status.
 * Body: { role_mode, diner_user_id?, cook_user_id? }
 */
export function createOrder(req: Request, res: Response): void {
  const coupleSpaceId = req.coupleSpaceId;
  if (!coupleSpaceId) {
    res.status(400).json({ success: false, message: '缺少情侣空间信息' });
    return;
  }

  const userId = req.user?.userId;
  if (!userId) {
    res.status(401).json({ success: false, message: '未认证' });
    return;
  }

  const { role_mode, diner_user_id, cook_user_id } = req.body as {
    role_mode?: string;
    diner_user_id?: number;
    cook_user_id?: number;
  };

  if (!role_mode || !VALID_ROLE_MODES.includes(role_mode as (typeof VALID_ROLE_MODES)[number])) {
    res.status(400).json({ success: false, message: '无效的角色模式' });
    return;
  }

  const db = getDb();

  // Check for existing incomplete order in this couple space
  const existing = db.prepare(
    `SELECT order_id FROM orders WHERE couple_space_id = ? AND status IN (${INCOMPLETE_STATUSES.map(() => '?').join(',')})`
  ).get(coupleSpaceId, ...INCOMPLETE_STATUSES) as OrderRow | undefined;

  if (existing) {
    res.status(400).json({
      success: false,
      message: '当前已有进行中的订单，请先完成或取消后再创建新订单',
      data: { orderId: existing.order_id },
    });
    return;
  }

  const result = db.prepare(
    'INSERT INTO orders (couple_space_id, creator_user_id, diner_user_id, cook_user_id, role_mode) VALUES (?, ?, ?, ?, ?)'
  ).run(
    coupleSpaceId,
    userId,
    diner_user_id ?? null,
    cook_user_id ?? null,
    role_mode
  );

  const orderId = result.lastInsertRowid;

  res.status(201).json({
    success: true,
    data: {
      orderId,
      roleMode: role_mode,
      status: 'draft',
    },
  });
}

/**
 * GET /api/orders/current
 * Get the current incomplete order for the couple space, with full details.
 */
export function getCurrentOrder(req: Request, res: Response): void {
  const coupleSpaceId = req.coupleSpaceId;
  if (!coupleSpaceId) {
    res.status(400).json({ success: false, message: '缺少情侣空间信息' });
    return;
  }

  const db = getDb();

  const order = db.prepare(
    `SELECT * FROM orders WHERE couple_space_id = ? AND status IN (${INCOMPLETE_STATUSES.map(() => '?').join(',')}) ORDER BY created_at DESC LIMIT 1`
  ).get(coupleSpaceId, ...INCOMPLETE_STATUSES) as OrderRow | undefined;

  if (!order) {
    res.json({ success: true, data: null });
    return;
  }

  res.json({
    success: true,
    data: buildOrderResponse(db, order),
  });
}

function buildOrderResponse(db: ReturnType<typeof getDb>, order: OrderRow) {
  // Fetch order items with dish info
  const items = db.prepare(
    `SELECT oi.*, d.name as dish_name, d.description as dish_description,
            d.image_url as dish_image_url, d.category, d.difficulty, d.cooking_time
     FROM order_items oi
     JOIN dishes d ON oi.dish_id = d.dish_id
     WHERE oi.order_id = ?`
  ).all(order.order_id) as (OrderItemRow & {
    dish_name: string;
    dish_description: string;
    dish_image_url: string;
    category: string;
    difficulty: string;
    cooking_time: number;
  })[];

  // Fetch shopping items
  const shoppingItems = db.prepare(
    'SELECT * FROM shopping_items WHERE order_id = ? ORDER BY created_at ASC'
  ).all(order.order_id) as ShoppingItemRow[];

  return {
    orderId: order.order_id,
    coupleSpaceId: order.couple_space_id,
    creatorUserId: order.creator_user_id,
    dinerUserId: order.diner_user_id,
    cookUserId: order.cook_user_id,
    roleMode: order.role_mode,
    status: order.status,
    createdAt: order.created_at,
    updatedAt: order.updated_at,
    completedAt: order.completed_at,
    items: items.map((item) => ({
      itemId: item.item_id,
      dishId: item.dish_id,
      quantity: item.quantity,
      notes: item.notes,
      dish: {
        name: item.dish_name,
        description: item.dish_description,
        imageUrl: item.dish_image_url,
        category: item.category,
        difficulty: item.difficulty,
        cookingTime: item.cooking_time,
      },
    })),
    shoppingItems: shoppingItems.map((si) => ({
      itemId: si.item_id,
      name: si.name,
      checked: si.checked === 1,
      createdAt: si.created_at,
    })),
  };
}
