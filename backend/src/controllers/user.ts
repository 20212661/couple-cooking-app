import type { Request, Response } from 'express';
import { getDb } from '../db';
import { HttpError, requireUserId, sendData } from '../utils/http';
import { parseImageUrl } from '../utils/images';

const MAX_NICKNAME_LENGTH = 20;

interface UserRow {
  user_id: number;
  openid: string;
  nickname: string;
  avatar_url: string;
  created_at: string;
}

/**
 * GET /api/user/profile
 */
export function getProfile(req: Request, res: Response): void {
  const userId = requireUserId(req);
  const user = getDb().prepare('SELECT * FROM users WHERE user_id = ?').get(userId) as UserRow | undefined;

  // 令牌有效但用户已不存在（例如重建了数据库）：返回 401 让前端重新登录
  if (!user) throw new HttpError(401, '用户不存在，请重新登录');

  sendData(res, {
    userId: user.user_id,
    openid: user.openid,
    nickname: user.nickname,
    avatarUrl: user.avatar_url,
    createdAt: user.created_at,
  });
}

/**
 * PUT /api/user/profile
 * Body: { nickname, avatarUrl? } — 不传 avatarUrl 时保留原头像
 */
export function updateProfile(req: Request, res: Response): void {
  const userId = requireUserId(req);
  const { nickname, avatarUrl } = req.body as { nickname?: unknown; avatarUrl?: unknown };

  if (typeof nickname !== 'string' || !nickname.trim()) throw new HttpError(400, '昵称不能为空');
  if (nickname.trim().length > MAX_NICKNAME_LENGTH) {
    throw new HttpError(400, `昵称不能超过 ${MAX_NICKNAME_LENGTH} 字`);
  }
  const avatar = avatarUrl === undefined ? null : parseImageUrl(avatarUrl, '头像');

  getDb().prepare(
    'UPDATE users SET nickname = ?, avatar_url = COALESCE(?, avatar_url) WHERE user_id = ?'
  ).run(nickname.trim(), avatar, userId);

  getProfile(req, res);
}
