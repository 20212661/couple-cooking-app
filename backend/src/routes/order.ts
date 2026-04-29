import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { coupleSpaceMiddleware } from '../middleware/coupleSpace';
import { createOrder, getCurrentOrder } from '../controllers/order';

export const router = Router();

router.use(authMiddleware);
router.use(coupleSpaceMiddleware);

router.post('/', createOrder);
router.get('/current', getCurrentOrder);
