import type { Request, Response } from 'express';
import { getDb } from '../db';

interface UserRow {
  user_id: number;
  openid: string;
  nickname: string;
  avatar_url: string;
  created_at: string;
}

export function getProfile(req: Request, res: Response): void {
  const userId = req.user?.userId;
  if (!userId) {
    res.status(401).json({ success: false, message: '未认证' });
    return;
  }

  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE user_id = ?').get(userId) as UserRow | undefined;

  if (!user) {
    res.status(404).json({ success: false, message: '用户不存在' });
    return;
  }

  res.json({
    success: true,
    data: {
      userId: user.user_id,
      openid: user.openid,
      nickname: user.nickname,
      avatarUrl: user.avatar_url,
      createdAt: user.created_at,
    },
  });
}
