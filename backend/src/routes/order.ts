import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { coupleSpaceMiddleware } from '../middleware/coupleSpace';
import { createOrder, getCurrentOrder, updateOrderItems, getOrderById } from '../controllers/order';

export const router = Router();

router.use(authMiddleware);
router.use(coupleSpaceMiddleware);

router.post('/', createOrder);
router.get('/current', getCurrentOrder);
router.patch('/:id/items', updateOrderItems);
router.get('/:id', getOrderById);
