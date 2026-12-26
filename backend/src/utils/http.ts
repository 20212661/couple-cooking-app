import type { Request, Response } from 'express';

/** 业务错误：在控制器中直接 throw，由全局 errorHandler 转成统一的响应格式 */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly data?: unknown,
  ) {
    super(message);
  }
}

export function sendData(res: Response, data: unknown, status = 200): void {
  res.status(status).json({ success: true, data });
}

/** 解析路径中的 :id，label 用于错误信息，例如「无效的订单 ID」 */
export function parseIdParam(req: Request, label: string): number {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new HttpError(400, `无效的${label} ID`);
  }
  return id;
}

/** 取当前登录用户 ID（须位于 authMiddleware 之后） */
export function requireUserId(req: Request): number {
  if (!req.user) throw new HttpError(401, '未认证');
  return req.user.userId;
}

/** 取当前情侣空间（须位于 coupleSpaceMiddleware 之后） */
export function requireCoupleSpace(req: Request): { coupleSpaceId: number; partnerId: number | null } {
  if (!req.coupleSpace) throw new HttpError(400, '缺少情侣空间信息');
  return req.coupleSpace;
}
