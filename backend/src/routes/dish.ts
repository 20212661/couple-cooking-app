import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { coupleSpaceMiddleware } from '../middleware/coupleSpace';
import { listDishes, getRandomDishes, getDishDetail } from '../controllers/dish';

export const router = Router();

router.use(authMiddleware);
router.use(coupleSpaceMiddleware);

router.get('/', listDishes);
router.get('/random', getRandomDishes);
router.get('/:id', getDishDetail);
