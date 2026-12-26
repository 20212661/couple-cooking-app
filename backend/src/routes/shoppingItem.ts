import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { coupleSpaceMiddleware } from '../middleware/coupleSpace';
import {
  checkShoppingItem,
  updateShoppingItem,
  deleteShoppingItem,
} from '../controllers/shoppingItem';

export const router = Router();

router.use(authMiddleware);
router.use(coupleSpaceMiddleware);

// 微信小程序的 wx.request 不支持 PATCH，因此同时提供 PUT
router.route('/:id/check').put(checkShoppingItem).patch(checkShoppingItem);
router.route('/:id').put(updateShoppingItem).patch(updateShoppingItem);
router.delete('/:id', deleteShoppingItem);
