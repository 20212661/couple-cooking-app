import type { Request, Response, NextFunction } from 'express';
import { getDb } from '../db';

interface CoupleSpaceRow {
  couple_space_id: number;
}

/**
 * Middleware that resolves the authenticated user's couple_space_id.
 * Attaches req.coupleSpaceId for downstream handlers.
 * Returns 400 if user is not bound to a couple space.
 */
export function coupleSpaceMiddleware(req: Request, res: Response, next: NextFunction): void {
  const userId = req.user?.userId;
  if (!userId) {
    res.status(401).json({ success: false, message: '未认证' });
    return;
  }

  const db = getDb();
  const space = db.prepare(
    "SELECT couple_space_id FROM couple_spaces WHERE (user1_id = ? OR user2_id = ?) AND status = 'active'"
  ).get(userId, userId) as CoupleSpaceRow | undefined;

  if (!space) {
    res.status(400).json({ success: false, message: '您还未绑定情侣空间' });
    return;
  }

  req.coupleSpaceId = space.couple_space_id;
  next();
}

// Extend Express Request
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      coupleSpaceId?: number;
    }
  }
}
