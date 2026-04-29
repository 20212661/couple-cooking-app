import type { Request, Response } from 'express';
import { getDb } from '../db';

interface DishStepRow {
  step_id: number;
  dish_id: number;
  step_number: number;
  description: string;
  duration_minutes: number;
}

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

/**
 * PATCH /api/orders/:id/items
 * Update the dish list for a draft order.
 * Body: { items: [{ dish_id, quantity, notes? }] }
 * Replaces all order_items, then regenerates shopping_items and order_cooking_steps.
 */
export function updateOrderItems(req: Request, res: Response): void {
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

  const { items } = req.body as {
    items?: { dish_id: number; quantity: number; notes?: string }[];
  };

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ success: false, message: 'items 不能为空数组' });
    return;
  }

  for (const item of items) {
    if (!item.dish_id || !Number.isInteger(item.dish_id)) {
      res.status(400).json({ success: false, message: '每个 item 必须有有效的 dish_id' });
      return;
    }
    if (!item.quantity || !Number.isInteger(item.quantity) || item.quantity < 1) {
      res.status(400).json({ success: false, message: '每个 item 必须有有效的 quantity (≥1)' });
      return;
    }
  }

  const db = getDb();

  // Verify order exists, belongs to this couple space, and is in draft status
  const order = db.prepare(
    'SELECT * FROM orders WHERE order_id = ? AND couple_space_id = ?'
  ).get(orderId, coupleSpaceId) as OrderRow | undefined;

  if (!order) {
    res.status(404).json({ success: false, message: '订单不存在' });
    return;
  }

  if (order.status !== 'draft') {
    res.status(400).json({ success: false, message: '只能修改草稿状态的订单' });
    return;
  }

  // Validate all dish_ids exist in this couple space
  const dishIds = items.map((item) => item.dish_id);
  const placeholders = dishIds.map(() => '?').join(',');
  const validDishes = db.prepare(
    `SELECT dish_id FROM dishes WHERE dish_id IN (${placeholders}) AND couple_space_id = ?`
  ).all(...dishIds, coupleSpaceId) as { dish_id: number }[];

  if (validDishes.length !== dishIds.length) {
    res.status(400).json({ success: false, message: '部分菜品不存在或不属于当前情侣空间' });
    return;
  }

  // Use a transaction to replace items, shopping items, and cooking steps atomically
  const transaction = db.transaction(() => {
    // Delete existing order items, shopping items, and cooking steps
    db.prepare('DELETE FROM order_items WHERE order_id = ?').run(orderId);
    db.prepare('DELETE FROM shopping_items WHERE order_id = ?').run(orderId);
    db.prepare('DELETE FROM order_cooking_steps WHERE order_id = ?').run(orderId);

    // Insert new order items
    const insertItem = db.prepare(
      'INSERT INTO order_items (order_id, dish_id, quantity, notes) VALUES (?, ?, ?, ?)'
    );

    // Collect unique dish IDs for shopping items and cooking steps generation
    const uniqueDishIds = [...new Set(dishIds)];

    // Fetch dish names for shopping items
    const dishNameMap = new Map<number, string>();
    const dishRows = db.prepare(
      `SELECT dish_id, name FROM dishes WHERE dish_id IN (${uniqueDishIds.map(() => '?').join(',')})`
    ).all(...uniqueDishIds) as { dish_id: number; name: string }[];
    for (const row of dishRows) {
      dishNameMap.set(row.dish_id, row.name);
    }

    // Insert shopping items (one per dish: "[菜名]食材")
    const insertShoppingItem = db.prepare(
      'INSERT INTO shopping_items (order_id, name) VALUES (?, ?)'
    );

    // Fetch dish steps for cooking steps generation
    const insertCookingStep = db.prepare(
      'INSERT INTO order_cooking_steps (order_id, dish_id, step_number, description) VALUES (?, ?, ?, ?)'
    );

    for (const dishId of uniqueDishIds) {
      const dishName = dishNameMap.get(dishId);
      if (dishName) {
        insertShoppingItem.run(orderId, `${dishName}食材`);
      }

      // Copy dish steps to order_cooking_steps
      const steps = db.prepare(
        'SELECT * FROM dish_steps WHERE dish_id = ? ORDER BY step_number'
      ).all(dishId) as DishStepRow[];

      for (const step of steps) {
        insertCookingStep.run(orderId, dishId, step.step_number, step.description);
      }
    }

    // Insert order items
    for (const item of items) {
      insertItem.run(orderId, item.dish_id, item.quantity, item.notes ?? '');
    }

    // Update order's updated_at
    db.prepare("UPDATE orders SET updated_at = datetime('now') WHERE order_id = ?").run(orderId);
  });

  transaction();

  // Fetch updated order for response
  const updatedOrder = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId) as OrderRow;

  res.json({
    success: true,
    data: buildOrderResponse(db, updatedOrder),
  });
}

/**
 * GET /api/orders/history
 * Get completed orders for the couple space.
 */
export function getOrderHistory(req: Request, res: Response): void {
  const coupleSpaceId = req.coupleSpaceId;
  if (!coupleSpaceId) {
    res.status(400).json({ success: false, message: '缺少情侣空间信息' });
    return;
  }

  const db = getDb();

  const orders = db.prepare(
    "SELECT * FROM orders WHERE couple_space_id = ? AND status = 'completed' ORDER BY completed_at DESC"
  ).all(coupleSpaceId) as OrderRow[];

  const history = orders.map((order) => {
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

    return {
      orderId: order.order_id,
      roleMode: order.role_mode,
      status: order.status,
      createdAt: order.created_at,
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
    };
  });

  res.json({ success: true, data: history });
}

/**
 * GET /api/orders/:id
 * Get full order details by ID.
 */
export function getOrderById(req: Request, res: Response): void {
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

  res.json({
    success: true,
    data: buildOrderResponse(db, order),
  });
}

/**
 * POST /api/orders/:id/submit
 * Transition order from draft → pending_confirm.
 */
export function submitOrder(req: Request, res: Response): void {
  transitionOrderStatus(req, res, 'draft', 'pending_confirm');
}

/**
 * POST /api/orders/:id/confirm
 * Transition order from pending_confirm → waiting_shopping.
 */
export function confirmOrder(req: Request, res: Response): void {
  transitionOrderStatus(req, res, 'pending_confirm', 'waiting_shopping');
}

/**
 * POST /api/orders/:id/start-cooking
 * Transition order from waiting_shopping → cooking.
 */
export function startCooking(req: Request, res: Response): void {
  transitionOrderStatus(req, res, 'waiting_shopping', 'cooking');
}

/**
 * POST /api/orders/:id/complete
 * Transition order from cooking → completed, record completed_at.
 */
export function completeOrder(req: Request, res: Response): void {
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

  if (order.status !== 'cooking') {
    res.status(400).json({
      success: false,
      message: `当前状态为 ${order.status}，只有 cooking 状态可以完成`,
    });
    return;
  }

  db.prepare(
    "UPDATE orders SET status = 'completed', completed_at = datetime('now'), updated_at = datetime('now') WHERE order_id = ?"
  ).run(orderId);

  const updatedOrder = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId) as OrderRow;

  res.json({
    success: true,
    data: buildOrderResponse(db, updatedOrder),
  });
}

/**
 * Generic status transition helper.
 * Validates current status matches `from`, then transitions to `to`.
 */
function transitionOrderStatus(
  req: Request,
  res: Response,
  from: string,
  to: string,
): void {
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

  if (order.status !== from) {
    res.status(400).json({
      success: false,
      message: `当前状态为 ${order.status}，只有 ${from} 状态可以执行此操作`,
    });
    return;
  }

  db.prepare(
    "UPDATE orders SET status = ?, updated_at = datetime('now') WHERE order_id = ?"
  ).run(to, orderId);

  const updatedOrder = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId) as OrderRow;

  res.json({
    success: true,
    data: buildOrderResponse(db, updatedOrder),
  });
}

/**
 * POST /api/orders/:id/role-switch/request
 * Request a role mode switch for an order.
 * Body: { requested_role_mode, to_user_id }
 */
export function requestRoleSwitch(req: Request, res: Response): void {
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

  const orderId = Number(req.params.id);
  if (!orderId || !Number.isInteger(orderId)) {
    res.status(400).json({ success: false, message: '无效的订单 ID' });
    return;
  }

  const { requested_role_mode, to_user_id } = req.body as {
    requested_role_mode?: string;
    to_user_id?: number;
  };

  if (!requested_role_mode || !VALID_ROLE_MODES.includes(requested_role_mode as (typeof VALID_ROLE_MODES)[number])) {
    res.status(400).json({ success: false, message: '无效的角色模式' });
    return;
  }

  if (!to_user_id || !Number.isInteger(to_user_id)) {
    res.status(400).json({ success: false, message: '缺少目标用户 ID' });
    return;
  }

  const db = getDb();

  // Verify order exists and belongs to couple space
  const order = db.prepare(
    'SELECT * FROM orders WHERE order_id = ? AND couple_space_id = ?'
  ).get(orderId, coupleSpaceId) as OrderRow | undefined;

  if (!order) {
    res.status(404).json({ success: false, message: '订单不存在' });
    return;
  }

  // Only allow role switch before cooking starts
  if (order.status === 'completed' || order.status === 'cancelled') {
    res.status(400).json({ success: false, message: '已完成或已取消的订单不能切换角色' });
    return;
  }

  // Cannot request if current role mode is the same
  if (order.role_mode === requested_role_mode) {
    res.status(400).json({ success: false, message: '请求的角色模式与当前相同' });
    return;
  }

  // Check for existing pending switch request on this order
  const existingPending = db.prepare(
    "SELECT request_id FROM role_switch_requests WHERE order_id = ? AND status = 'pending'"
  ).get(orderId) as { request_id: number } | undefined;

  if (existingPending) {
    res.status(400).json({ success: false, message: '该订单已有待处理的角色切换请求' });
    return;
  }

  const result = db.prepare(
    'INSERT INTO role_switch_requests (order_id, from_user_id, to_user_id, current_role_mode, requested_role_mode) VALUES (?, ?, ?, ?, ?)'
  ).run(orderId, userId, to_user_id, order.role_mode, requested_role_mode);

  res.status(201).json({
    success: true,
    data: {
      requestId: result.lastInsertRowid,
      orderId,
      fromUserId: userId,
      toUserId: to_user_id,
      currentRoleMode: order.role_mode,
      requestedRoleMode: requested_role_mode,
      status: 'pending',
    },
  });
}

/**
 * POST /api/orders/:id/role-switch/confirm
 * Confirm a pending role switch request. Updates the order's role_mode and diner/cook.
 */
export function confirmRoleSwitch(req: Request, res: Response): void {
  resolveRoleSwitch(req, res, 'approved');
}

/**
 * POST /api/orders/:id/role-switch/reject
 * Reject a pending role switch request.
 */
export function rejectRoleSwitch(req: Request, res: Response): void {
  resolveRoleSwitch(req, res, 'rejected');
}

function resolveRoleSwitch(req: Request, res: Response, newStatus: 'approved' | 'rejected'): void {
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

  const orderId = Number(req.params.id);
  if (!orderId || !Number.isInteger(orderId)) {
    res.status(400).json({ success: false, message: '无效的订单 ID' });
    return;
  }

  const db = getDb();

  // Find the pending request for this order
  const switchRequest = db.prepare(
    'SELECT * FROM role_switch_requests WHERE order_id = ? AND status = \'pending\''
  ).get(orderId) as {
    request_id: number;
    order_id: number;
    from_user_id: number;
    to_user_id: number;
    current_role_mode: string;
    requested_role_mode: string;
    status: string;
    created_at: string;
  } | undefined;

  if (!switchRequest) {
    res.status(404).json({ success: false, message: '没有待处理的角色切换请求' });
    return;
  }

  // Only the target user (to_user_id) can confirm/reject
  if (userId !== switchRequest.to_user_id) {
    res.status(403).json({ success: false, message: '只有被请求的用户才能确认或拒绝' });
    return;
  }

  if (newStatus === 'approved') {
    // Use a transaction to update both the request and the order
    const transaction = db.transaction(() => {
      db.prepare(
        "UPDATE role_switch_requests SET status = 'approved' WHERE request_id = ?"
      ).run(switchRequest.request_id);

      // Compute new diner/cook based on requested role mode
      const coupleSpace = db.prepare(
        'SELECT user1_id, user2_id FROM couple_spaces WHERE couple_space_id = ?'
      ).get(coupleSpaceId) as { user1_id: number; user2_id: number } | undefined;

      if (!coupleSpace) {
        throw new Error('情侣空间不存在');
      }

      const requesterId = switchRequest.from_user_id;
      const partnerId = switchRequest.to_user_id;

      let newDinerId: number | null = null;
      let newCookId: number | null = null;

      switch (switchRequest.requested_role_mode) {
        case 'self_order_partner_cook':
          newDinerId = requesterId;
          newCookId = partnerId;
          break;
        case 'partner_order_self_cook':
          newDinerId = partnerId;
          newCookId = requesterId;
          break;
        case 'together':
          newDinerId = null;
          newCookId = null;
          break;
        case 'self_order_self_cook':
          newDinerId = requesterId;
          newCookId = requesterId;
          break;
      }

      db.prepare(
        "UPDATE orders SET role_mode = ?, diner_user_id = ?, cook_user_id = ?, updated_at = datetime('now') WHERE order_id = ?"
      ).run(switchRequest.requested_role_mode, newDinerId, newCookId, orderId);
    });

    transaction();
  } else {
    db.prepare(
      "UPDATE role_switch_requests SET status = 'rejected' WHERE request_id = ?"
    ).run(switchRequest.request_id);
  }

  // Fetch updated order for response
  const updatedOrder = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId) as OrderRow;

  res.json({
    success: true,
    data: {
      requestId: switchRequest.request_id,
      status: newStatus,
      order: buildOrderResponse(db, updatedOrder),
    },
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

  // Fetch cooking steps
  const cookingSteps = db.prepare(
    `SELECT * FROM order_cooking_steps WHERE order_id = ? ORDER BY dish_id, step_number`
  ).all(order.order_id) as CookingStepRow[];

  // Fetch pending role switch request (if any)
  const pendingSwitch = db.prepare(
    "SELECT request_id, from_user_id, to_user_id, current_role_mode, requested_role_mode, status, created_at FROM role_switch_requests WHERE order_id = ? AND status = 'pending' LIMIT 1"
  ).get(order.order_id) as {
    request_id: number;
    from_user_id: number;
    to_user_id: number;
    current_role_mode: string;
    requested_role_mode: string;
    status: string;
    created_at: string;
  } | undefined;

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
    pendingRoleSwitchRequest: pendingSwitch ? {
      requestId: pendingSwitch.request_id,
      fromUserId: pendingSwitch.from_user_id,
      toUserId: pendingSwitch.to_user_id,
      currentRoleMode: pendingSwitch.current_role_mode,
      requestedRoleMode: pendingSwitch.requested_role_mode,
      status: pendingSwitch.status,
      createdAt: pendingSwitch.created_at,
    } : null,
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
    cookingSteps: cookingSteps.map((cs) => ({
      stepId: cs.step_id,
      dishId: cs.dish_id,
      stepNumber: cs.step_number,
      description: cs.description,
      checked: cs.checked === 1,
      checkedAt: cs.checked_at,
    })),
  };
}
