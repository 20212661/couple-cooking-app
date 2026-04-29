import { Router } from 'express';
import { getProfile } from '../controllers/user';
import { authMiddleware } from '../middleware/auth';

export const router = Router();

router.get('/profile', authMiddleware, getProfile);
