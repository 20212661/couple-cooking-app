import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { createCoupleSpace, bindCoupleSpace, getCurrentCoupleSpace } from '../controllers/couple';

export const router = Router();

router.use(authMiddleware);

router.post('/create', createCoupleSpace);
router.post('/bind', bindCoupleSpace);
router.get('/current', getCurrentCoupleSpace);
