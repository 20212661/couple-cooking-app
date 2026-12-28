import type { Request, Response, NextFunction } from 'express';
import { getDb } from '../db';
import { HttpError, requireUserId } from '../utils/http';

/**
 * Middleware that resolves the authenticated user's couple space.
 * Attaches req.coupleSpace (space id + partner id) for downstream handlers.
 * Returns 400 if user is not bound to a couple space.
 */
export function coupleSpaceMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const userId = requireUserId(req);

  const space = getDb().prepare(
    "SELECT couple_space_id, user1_id, user2_id FROM couple_spaces WHERE (user1_id = ? OR user2_id = ?) AND status = 'active'"
  ).get(userId, userId) as
    | { couple_space_id: number; user1_id: number; user2_id: number | null }
    | undefined;

  if (!space) {
    throw new HttpError(400, '您还未绑定情侣空间');
  }

  req.coupleSpace = {
    coupleSpaceId: space.couple_space_id,
    partnerId: space.user1_id === userId ? space.user2_id : space.user1_id,
  };
  next();
}

// Extend Express Request
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      coupleSpace?: {
        coupleSpaceId: number;
        /** 另一半尚未加入时为 null */
        partnerId: number | null;
      };
    }
  }
}
