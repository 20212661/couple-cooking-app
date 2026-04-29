import { Router } from 'express';

export const router = Router();

router.get('/', (_req, res) => {
  res.json({ message: '情侣做饭点餐小程序 API' });
});
