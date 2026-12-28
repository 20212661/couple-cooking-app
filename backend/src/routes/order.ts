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
  cancelOrder,
  reviewOrder,
  requestRoleSwitch,
  confirmRoleSwitch,
  rejectRoleSwitch,
} from '../controllers/order';
import {
  getShoppingList,
  addShoppingItem,
  claimRestItems,
} from '../controllers/shoppingItem';
import { claimDishSteps, getCookingSteps } from '../controllers/cookingStep';

export const router = Router();

router.use(authMiddleware);
router.use(coupleSpaceMiddleware);

router.post('/', createOrder);
router.get('/current', getCurrentOrder);
router.get('/history', getOrderHistory);
// 微信小程序的 wx.request 不支持 PATCH，因此同时提供 PUT
router.route('/:id/items').put(updateOrderItems).patch(updateOrderItems);
router.post('/:id/submit', submitOrder);
router.post('/:id/confirm', confirmOrder);
router.post('/:id/start-cooking', startCooking);
router.post('/:id/complete', completeOrder);
router.post('/:id/cancel', cancelOrder);
router.put('/:id/review', reviewOrder);
router.post('/:id/role-switch/request', requestRoleSwitch);
router.post('/:id/role-switch/confirm', confirmRoleSwitch);
router.post('/:id/role-switch/reject', rejectRoleSwitch);
router.get('/:id/shopping-list', getShoppingList);
router.post('/:id/shopping-items', addShoppingItem);
router.put('/:id/shopping-items/claim', claimRestItems);
router.get('/:id/cooking-steps', getCookingSteps);
router.put('/:id/cooking-steps/claim', claimDishSteps);
router.get('/:id', getOrderById);
