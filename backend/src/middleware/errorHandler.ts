import type { Request, Response, NextFunction } from 'express';

interface AppError extends Error {
  status?: number;
  data?: unknown;
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ success: false, message: '接口不存在' });
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const status = err.status ?? 500;

  // 4xx 是正常的业务拒绝，只有服务端错误才需要堆栈
  if (status >= 500) {
    console.error(`[Error] ${err.message}`, err.stack);
  }

  res.status(status).json({
    success: false,
    message: status === 500 ? 'Internal Server Error' : err.message,
    ...(err.data === undefined ? {} : { data: err.data }),
  });
}
