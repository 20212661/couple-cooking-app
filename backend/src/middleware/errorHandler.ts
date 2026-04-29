import type { Request, Response, NextFunction } from 'express';

interface AppError extends Error {
  status?: number;
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error(`[Error] ${err.message}`, err.stack);

  const status = err.status ?? 500;
  const message = status === 500 ? 'Internal Server Error' : err.message;

  res.status(status).json({
    success: false,
    message,
  });
}
