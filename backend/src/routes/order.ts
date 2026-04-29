import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { coupleSpaceMiddleware } from '../middleware/coupleSpace';
import {
  createOrder,
  getCurrentOrder,
  updateOrderItems,
  getOrderById,
  submitOrder,
  confirmOrder,
  startCooking,
  completeOrder,
  requestRoleSwitch,
  confirmRoleSwitch,
  rejectRoleSwitch,
} from '../controllers/order';

export const router = Router();

router.use(authMiddleware);
router.use(coupleSpaceMiddleware);

router.post('/', createOrder);
router.get('/current', getCurrentOrder);
router.patch('/:id/items', updateOrderItems);
router.post('/:id/submit', submitOrder);
router.post('/:id/confirm', confirmOrder);
router.post('/:id/start-cooking', startCooking);
router.post('/:id/complete', completeOrder);
router.post('/:id/role-switch/request', requestRoleSwitch);
router.post('/:id/role-switch/confirm', confirmRoleSwitch);
router.post('/:id/role-switch/reject', rejectRoleSwitch);
router.get('/:id', getOrderById);
