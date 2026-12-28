import { randomInt } from 'crypto';
import type { Request, Response } from 'express';
import { seedDefaultDishes } from '../data/defaultDishes';
import { getDb } from '../db';
import { HttpError, requireUserId, sendData } from '../utils/http';

interface CoupleSpaceRow {
  couple_space_id: number;
  user1_id: number;
  user2_id: number | null;
  invite_code: string;
  status: string;
  created_at: string;
  together_since: string | null;
}

// 去掉了容易混淆的 0/O、1/I
const INVITE_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const INVITE_CODE_LENGTH = 6;

function generateInviteCode(db: ReturnType<typeof getDb>): string {
  const exists = db.prepare('SELECT 1 FROM couple_spaces WHERE invite_code = ?');
  for (let attempt = 0; attempt < 10; attempt++) {
    const code = Array.from(
      { length: INVITE_CODE_LENGTH },
      () => INVITE_CODE_CHARS[randomInt(INVITE_CODE_CHARS.length)],
    ).join('');
    if (!exists.get(code)) return code;
  }
  throw new Error('无法生成唯一邀请码');
}

function findUserCoupleSpace(db: ReturnType<typeof getDb>, userId: number): CoupleSpaceRow | undefined {
  return db.prepare(
    "SELECT * FROM couple_spaces WHERE (user1_id = ? OR user2_id = ?) AND status = 'active'"
  ).get(userId, userId) as CoupleSpaceRow | undefined;
}

/**
 * POST /api/couple/create
 * Create a new couple space with a 6-char invite code and the default dishes.
 */
export function createCoupleSpace(req: Request, res: Response): void {
  const userId = requireUserId(req);
  const db = getDb();

  if (findUserCoupleSpace(db, userId)) {
    throw new HttpError(400, '您已绑定情侣空间，不能重复创建');
  }

  const inviteCode = generateInviteCode(db);
  const coupleSpaceId = db.transaction(() => {
    const result = db.prepare(
      'INSERT INTO couple_spaces (user1_id, invite_code) VALUES (?, ?)'
    ).run(userId, inviteCode);
    const id = Number(result.lastInsertRowid);
    seedDefaultDishes(db, id, userId);
    return id;
  })();

  sendData(res, { coupleSpaceId, inviteCode });
}

/**
 * POST /api/couple/bind
 * Bind to a couple space via invite code.
 * 如果用户自己创建过空间但还没有人加入，会先停用那个空间——否则双方都点了「创建」就谁也无法加入对方。
 */
export function bindCoupleSpace(req: Request, res: Response): void {
  const userId = requireUserId(req);

  const { inviteCode } = req.body as { inviteCode?: unknown };
  if (typeof inviteCode !== 'string' || !inviteCode.trim()) {
    throw new HttpError(400, '缺少邀请码');
  }

  const db = getDb();

  const existing = findUserCoupleSpace(db, userId);
  if (existing && existing.user2_id !== null) {
    throw new HttpError(400, '您已绑定情侣空间，不能重复绑定');
  }

  const space = db.prepare(
    "SELECT * FROM couple_spaces WHERE invite_code = ? AND status = 'active'"
  ).get(inviteCode.trim().toUpperCase()) as CoupleSpaceRow | undefined;

  if (!space) throw new HttpError(404, '邀请码无效');
  if (space.user1_id === userId) throw new HttpError(400, '不能绑定自己的邀请码');
  if (space.user2_id !== null) throw new HttpError(400, '该情侣空间已绑定其他用户');

  db.transaction(() => {
    if (existing) {
      db.prepare("UPDATE couple_spaces SET status = 'inactive' WHERE couple_space_id = ?")
        .run(existing.couple_space_id);
    }
    db.prepare('UPDATE couple_spaces SET user2_id = ? WHERE couple_space_id = ?')
      .run(userId, space.couple_space_id);
  })();

  sendData(res, { coupleSpaceId: space.couple_space_id });
}

/**
 * GET /api/couple/current
 * Get current user's couple space info including partner details.
 */
export function getCurrentCoupleSpace(req: Request, res: Response): void {
  const userId = requireUserId(req);
  const db = getDb();

  const space = findUserCoupleSpace(db, userId);
  if (!space) {
    sendData(res, null);
    return;
  }

  const partnerId = space.user1_id === userId ? space.user2_id : space.user1_id;
  const partner = partnerId === null
    ? undefined
    : db.prepare(
      'SELECT user_id AS userId, nickname, avatar_url AS avatarUrl FROM users WHERE user_id = ?'
    ).get(partnerId);

  sendData(res, {
    coupleSpaceId: space.couple_space_id,
    inviteCode: space.invite_code,
    status: space.status,
    createdAt: space.created_at,
    togetherSince: space.together_since,
    partner: partner ?? null,
  });
}

/** 是否是真实存在的日期，排除 2024-02-31 这类会被自动进位的值 */
function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/**
 * PUT /api/couple/together-since
 * 设置在一起的日期，两个人共用。Body: { date: 'YYYY-MM-DD' }
 */
export function setTogetherSince(req: Request, res: Response): void {
  const userId = requireUserId(req);
  const { date } = req.body as { date?: unknown };
  if (!isCalendarDate(date)) throw new HttpError(400, '日期格式不正确');
  // 服务器按 UTC 计算，用户所在时区最多早一天
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  if (date > tomorrow) throw new HttpError(400, '不能选择将来的日期');

  const db = getDb();
  const space = findUserCoupleSpace(db, userId);
  if (!space) throw new HttpError(400, '还没有情侣空间');
  db.prepare('UPDATE couple_spaces SET together_since = ? WHERE couple_space_id = ?').run(date, space.couple_space_id);
  sendData(res, { togetherSince: date });
}
