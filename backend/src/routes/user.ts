import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/user';
import { authMiddleware } from '../middleware/auth';

export const router = Router();

router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);
