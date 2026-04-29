import { Router } from 'express';
import { wechatLogin } from '../controllers/auth';

export const router = Router();

router.post('/wechat-login', wechatLogin);
