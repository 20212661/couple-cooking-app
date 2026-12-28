import type { Request, Response } from 'express';
import { getDb } from '../db';
import { generateToken } from '../middleware/auth';
import { HttpError, sendData } from '../utils/http';
import { code2OpenId } from '../utils/wechat';

interface UserRow {
  user_id: number;
  openid: string;
  nickname: string;
  avatar_url: string;
  created_at: string;
}

/**
 * POST /api/auth/wechat-login
 * Exchange a wx.login code for a token, creating the user on first login.
 */
export async function wechatLogin(req: Request, res: Response): Promise<void> {
  const { code } = req.body as { code?: unknown };
  if (typeof code !== 'string' || !code) {
    throw new HttpError(400, '缺少 code 参数');
  }

  const openid = await code2OpenId(code);

  const db = getDb();
  db.prepare(
    'INSERT INTO users (openid, nickname) VALUES (?, ?) ON CONFLICT(openid) DO NOTHING'
  ).run(openid, `用户${Date.now().toString().slice(-6)}`);
  const user = db.prepare('SELECT * FROM users WHERE openid = ?').get(openid) as UserRow;

  sendData(res, {
    token: generateToken(user.user_id),
    user: {
      userId: user.user_id,
      openid: user.openid,
      nickname: user.nickname,
      avatarUrl: user.avatar_url,
    },
  });
}
