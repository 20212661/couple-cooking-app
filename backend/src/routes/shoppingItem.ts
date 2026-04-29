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

router.patch('/:id/check', checkShoppingItem);
router.patch('/:id', updateShoppingItem);
router.delete('/:id', deleteShoppingItem);
