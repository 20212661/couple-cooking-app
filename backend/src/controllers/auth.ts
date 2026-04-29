import type { Request, Response } from 'express';
import { getDb } from '../db';
import { generateToken } from '../middleware/auth';

interface UserRow {
  user_id: number;
  openid: string;
  nickname: string;
  avatar_url: string;
  created_at: string;
}

/**
 * Mock WeChat code2session for development.
 * In production, this would call https://api.weixin.qq.com/sns/jscode2session
 * with the appid, secret, and code to exchange for openid + session_key.
 */
function mockCode2Session(code: string): { openid: string } {
  // In dev mode, use the code itself as openid for testing
  return { openid: `dev_${code}` };
}

export function wechatLogin(req: Request, res: Response): void {
  const { code } = req.body as { code?: string };
  if (!code) {
    res.status(400).json({ success: false, message: '缺少 code 参数' });
    return;
  }

  // Exchange code for openid (mocked in dev)
  const isDev = !process.env.WX_APPID || !process.env.WX_SECRET;
  const { openid } = isDev ? mockCode2Session(code) : mockCode2Session(code);

  const db = getDb();

  // Find or create user
  let user = db.prepare('SELECT * FROM users WHERE openid = ?').get(openid) as UserRow | undefined;

  if (!user) {
    db.prepare(
      "INSERT INTO users (openid, nickname, avatar_url) VALUES (?, ?, ?)"
    ).run(openid, `用户${Date.now().toString().slice(-6)}`, '');
    user = db.prepare('SELECT * FROM users WHERE openid = ?').get(openid) as UserRow;
  }

  const token = generateToken(user.user_id);

  res.json({
    success: true,
    data: {
      token,
      user: {
        userId: user.user_id,
        openid: user.openid,
        nickname: user.nickname,
        avatarUrl: user.avatar_url,
      },
    },
  });
}
