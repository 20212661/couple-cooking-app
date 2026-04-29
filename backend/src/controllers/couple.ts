import type { Request, Response } from 'express';
import { getDb } from '../db';

interface CoupleSpaceRow {
  couple_space_id: number;
  user1_id: number;
  user2_id: number | null;
  invite_code: string;
  status: string;
  created_at: string;
}

interface UserRow {
  user_id: number;
  openid: string;
  nickname: string;
  avatar_url: string;
}

function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function findUserCoupleSpace(db: ReturnType<typeof getDb>, userId: number): CoupleSpaceRow | undefined {
  return db.prepare(
    'SELECT * FROM couple_spaces WHERE (user1_id = ? OR user2_id = ?) AND status = \'active\''
  ).get(userId, userId) as CoupleSpaceRow | undefined;
}

/**
 * POST /api/couple/create
 * Create a new couple space with a 6-char invite code.
 */
export function createCoupleSpace(req: Request, res: Response): void {
  const userId = req.user?.userId;
  if (!userId) {
    res.status(401).json({ success: false, message: '未认证' });
    return;
  }

  const db = getDb();

  // Check if user already has an active couple space
  const existing = findUserCoupleSpace(db, userId);
  if (existing) {
    res.status(400).json({ success: false, message: '您已绑定情侣空间，不能重复创建' });
    return;
  }

  // Generate unique invite code
  let inviteCode = generateInviteCode();
  let attempts = 0;
  while (
    db.prepare('SELECT 1 FROM couple_spaces WHERE invite_code = ?').get(inviteCode) &&
    attempts < 10
  ) {
    inviteCode = generateInviteCode();
    attempts++;
  }

  const result = db.prepare(
    'INSERT INTO couple_spaces (user1_id, invite_code) VALUES (?, ?)'
  ).run(userId, inviteCode);

  res.json({
    success: true,
    data: {
      coupleSpaceId: result.lastInsertRowid,
      inviteCode,
    },
  });
}

/**
 * POST /api/couple/bind
 * Bind to a couple space via invite code.
 */
export function bindCoupleSpace(req: Request, res: Response): void {
  const userId = req.user?.userId;
  if (!userId) {
    res.status(401).json({ success: false, message: '未认证' });
    return;
  }

  const { inviteCode } = req.body as { inviteCode?: string };
  if (!inviteCode) {
    res.status(400).json({ success: false, message: '缺少邀请码' });
    return;
  }

  const db = getDb();

  // Check if user already bound
  const existing = findUserCoupleSpace(db, userId);
  if (existing) {
    res.status(400).json({ success: false, message: '您已绑定情侣空间，不能重复绑定' });
    return;
  }

  // Find the couple space by invite code
  const space = db.prepare(
    'SELECT * FROM couple_spaces WHERE invite_code = ? AND status = \'active\''
  ).get(inviteCode) as CoupleSpaceRow | undefined;

  if (!space) {
    res.status(404).json({ success: false, message: '邀请码无效' });
    return;
  }

  // Cannot bind to your own space
  if (space.user1_id === userId) {
    res.status(400).json({ success: false, message: '不能绑定自己的邀请码' });
    return;
  }

  // Space already has a partner
  if (space.user2_id !== null) {
    res.status(400).json({ success: false, message: '该情侣空间已绑定其他用户' });
    return;
  }

  db.prepare(
    'UPDATE couple_spaces SET user2_id = ? WHERE couple_space_id = ?'
  ).run(userId, space.couple_space_id);

  res.json({
    success: true,
    data: {
      coupleSpaceId: space.couple_space_id,
    },
  });
}

/**
 * GET /api/couple/current
 * Get current user's couple space info including partner details.
 */
export function getCurrentCoupleSpace(req: Request, res: Response): void {
  const userId = req.user?.userId;
  if (!userId) {
    res.status(401).json({ success: false, message: '未认证' });
    return;
  }

  const db = getDb();

  const space = findUserCoupleSpace(db, userId);
  if (!space) {
    res.json({ success: true, data: null });
    return;
  }

  // Determine partner id
  const partnerId = space.user1_id === userId ? space.user2_id : space.user1_id;

  let partner: { userId: number; nickname: string; avatarUrl: string } | null = null;
  if (partnerId) {
    const partnerUser = db.prepare(
      'SELECT user_id, nickname, avatar_url FROM users WHERE user_id = ?'
    ).get(partnerId) as (UserRow & { user_id: number }) | undefined;
    if (partnerUser) {
      partner = {
        userId: partnerUser.user_id,
        nickname: partnerUser.nickname,
        avatarUrl: partnerUser.avatar_url,
      };
    }
  }

  res.json({
    success: true,
    data: {
      coupleSpaceId: space.couple_space_id,
      inviteCode: space.invite_code,
      status: space.status,
      createdAt: space.created_at,
      partner,
    },
  });
}
