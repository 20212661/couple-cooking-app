import type { Request, Response } from 'express';
import { getDb } from '../db';

interface ShoppingItemRow {
  item_id: number;
  order_id: number;
  name: string;
  checked: number;
  created_at: string;
}

interface OrderRow {
  order_id: number;
  couple_space_id: number;
  status: string;
}

/**
 * GET /api/orders/:id/shopping-list
 * Return all shopping items for an order.
 */
export function getShoppingList(req: Request, res: Response): void {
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

  const items = db.prepare(
    'SELECT * FROM shopping_items WHERE order_id = ? ORDER BY created_at ASC'
  ).all(orderId) as ShoppingItemRow[];

  res.json({
    success: true,
    data: items.map((item) => ({
      itemId: item.item_id,
      orderId: item.order_id,
      name: item.name,
      checked: item.checked === 1,
      createdAt: item.created_at,
    })),
  });
}

/**
 * POST /api/orders/:id/shopping-items
 * Manually add a shopping item to an order.
 * Body: { name: string }
 */
export function addShoppingItem(req: Request, res: Response): void {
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

  const { name } = req.body as { name?: string };
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    res.status(400).json({ success: false, message: '购物项名称不能为空' });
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

  const result = db.prepare(
    'INSERT INTO shopping_items (order_id, name) VALUES (?, ?)'
  ).run(orderId, name.trim());

  res.status(201).json({
    success: true,
    data: {
      itemId: result.lastInsertRowid,
      orderId,
      name: name.trim(),
      checked: false,
    },
  });
}

/**
 * PATCH /api/shopping-items/:id/check
 * Toggle check/uncheck a shopping item.
 * Body: { checked: boolean }
 */
export function checkShoppingItem(req: Request, res: Response): void {
  const coupleSpaceId = req.coupleSpaceId;
  if (!coupleSpaceId) {
    res.status(400).json({ success: false, message: '缺少情侣空间信息' });
    return;
  }

  const itemId = Number(req.params.id);
  if (!itemId || !Number.isInteger(itemId)) {
    res.status(400).json({ success: false, message: '无效的购物项 ID' });
    return;
  }

  const { checked } = req.body as { checked?: boolean };
  if (typeof checked !== 'boolean') {
    res.status(400).json({ success: false, message: 'checked 必须为布尔值' });
    return;
  }

  const db = getDb();

  const item = db.prepare(
    `SELECT si.* FROM shopping_items si
     JOIN orders o ON si.order_id = o.order_id
     WHERE si.item_id = ? AND o.couple_space_id = ?`
  ).get(itemId, coupleSpaceId) as ShoppingItemRow | undefined;

  if (!item) {
    res.status(404).json({ success: false, message: '购物项不存在' });
    return;
  }

  if (checked) {
    db.prepare(
      "UPDATE shopping_items SET checked = 1, created_at = created_at WHERE item_id = ?"
    ).run(itemId);
  } else {
    db.prepare(
      "UPDATE shopping_items SET checked = 0 WHERE item_id = ?"
    ).run(itemId);
  }

  const updated = db.prepare(
    'SELECT * FROM shopping_items WHERE item_id = ?'
  ).get(itemId) as ShoppingItemRow;

  res.json({
    success: true,
    data: {
      itemId: updated.item_id,
      orderId: updated.order_id,
      name: updated.name,
      checked: updated.checked === 1,
      createdAt: updated.created_at,
    },
  });
}

/**
 * PATCH /api/shopping-items/:id
 * Update a shopping item's name.
 * Body: { name: string }
 */
export function updateShoppingItem(req: Request, res: Response): void {
  const coupleSpaceId = req.coupleSpaceId;
  if (!coupleSpaceId) {
    res.status(400).json({ success: false, message: '缺少情侣空间信息' });
    return;
  }

  const itemId = Number(req.params.id);
  if (!itemId || !Number.isInteger(itemId)) {
    res.status(400).json({ success: false, message: '无效的购物项 ID' });
    return;
  }

  const { name } = req.body as { name?: string };
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    res.status(400).json({ success: false, message: '购物项名称不能为空' });
    return;
  }

  const db = getDb();

  const item = db.prepare(
    `SELECT si.* FROM shopping_items si
     JOIN orders o ON si.order_id = o.order_id
     WHERE si.item_id = ? AND o.couple_space_id = ?`
  ).get(itemId, coupleSpaceId) as ShoppingItemRow | undefined;

  if (!item) {
    res.status(404).json({ success: false, message: '购物项不存在' });
    return;
  }

  db.prepare(
    'UPDATE shopping_items SET name = ? WHERE item_id = ?'
  ).run(name.trim(), itemId);

  const updated = db.prepare(
    'SELECT * FROM shopping_items WHERE item_id = ?'
  ).get(itemId) as ShoppingItemRow;

  res.json({
    success: true,
    data: {
      itemId: updated.item_id,
      orderId: updated.order_id,
      name: updated.name,
      checked: updated.checked === 1,
      createdAt: updated.created_at,
    },
  });
}

/**
 * DELETE /api/shopping-items/:id
 * Delete a shopping item.
 */
export function deleteShoppingItem(req: Request, res: Response): void {
  const coupleSpaceId = req.coupleSpaceId;
  if (!coupleSpaceId) {
    res.status(400).json({ success: false, message: '缺少情侣空间信息' });
    return;
  }

  const itemId = Number(req.params.id);
  if (!itemId || !Number.isInteger(itemId)) {
    res.status(400).json({ success: false, message: '无效的购物项 ID' });
    return;
  }

  const db = getDb();

  const item = db.prepare(
    `SELECT si.* FROM shopping_items si
     JOIN orders o ON si.order_id = o.order_id
     WHERE si.item_id = ? AND o.couple_space_id = ?`
  ).get(itemId, coupleSpaceId) as ShoppingItemRow | undefined;

  if (!item) {
    res.status(404).json({ success: false, message: '购物项不存在' });
    return;
  }

  db.prepare('DELETE FROM shopping_items WHERE item_id = ?').run(itemId);

  res.json({
    success: true,
    data: { itemId },
  });
}
