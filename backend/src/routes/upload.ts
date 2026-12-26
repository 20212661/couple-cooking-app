import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { authMiddleware } from '../middleware/auth';
import { HttpError, sendData } from '../utils/http';
import { MAX_IMAGE_BYTES, saveImage } from '../utils/images';

export const router = Router();

const receiveFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 5 },
}).single('file');

/** multer 的错误没有 HTTP 状态码，转成 400 */
function receiveImage(req: Request, res: Response, next: NextFunction): void {
  receiveFile(req, res, (err: unknown) => {
    if (!err) return next();
    const tooLarge = err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE';
    next(new HttpError(400, tooLarge ? `图片不能超过 ${MAX_IMAGE_BYTES / 1024 / 1024}MB` : '图片上传失败'));
  });
}

/**
 * POST /api/uploads
 * multipart/form-data，文件字段名为 file。返回 { url }，再随菜品或个人资料一起提交。
 */
router.post('/', authMiddleware, receiveImage, async (req, res) => {
  if (!req.file) throw new HttpError(400, '缺少图片文件');
  sendData(res, { url: await saveImage(req.file.buffer) }, 201);
});
