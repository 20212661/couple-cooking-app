import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { coupleSpaceMiddleware } from '../middleware/coupleSpace';
import {
  createOrder,
  getCurrentOrder,
  updateOrderItems,
  getOrderHistory,
  getOrderById,
  submitOrder,
  confirmOrder,
  startCooking,
  completeOrder,
  requestRoleSwitch,
  confirmRoleSwitch,
  rejectRoleSwitch,
} from '../controllers/order';
import {
  getShoppingList,
  addShoppingItem,
} from '../controllers/shoppingItem';
import { getCookingSteps } from '../controllers/cookingStep';

export const router = Router();

router.use(authMiddleware);
router.use(coupleSpaceMiddleware);

router.post('/', createOrder);
router.get('/current', getCurrentOrder);
router.get('/history', getOrderHistory);
router.patch('/:id/items', updateOrderItems);
router.post('/:id/submit', submitOrder);
router.post('/:id/confirm', confirmOrder);
router.post('/:id/start-cooking', startCooking);
router.post('/:id/complete', completeOrder);
router.post('/:id/role-switch/request', requestRoleSwitch);
router.post('/:id/role-switch/confirm', confirmRoleSwitch);
router.post('/:id/role-switch/reject', rejectRoleSwitch);
router.get('/:id/shopping-list', getShoppingList);
router.post('/:id/shopping-items', addShoppingItem);
router.get('/:id/cooking-steps', getCookingSteps);
router.get('/:id', getOrderById);
