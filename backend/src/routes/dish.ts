import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { coupleSpaceMiddleware } from '../middleware/coupleSpace';
import {
  createDish,
  deleteDish,
  getDishDetail,
  getRandomDishes,
  listDishes,
  setDishWish,
  updateDish,
} from '../controllers/dish';

export const router = Router();

router.use(authMiddleware);
router.use(coupleSpaceMiddleware);

router.get('/', listDishes);
router.get('/random', getRandomDishes);
router.get('/:id', getDishDetail);
router.post('/', createDish);
router.put('/:id', updateDish);
router.put('/:id/wish', setDishWish);
router.delete('/:id', deleteDish);
