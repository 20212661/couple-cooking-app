import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { coupleSpaceMiddleware } from '../middleware/coupleSpace';
import { checkCookingStep } from '../controllers/cookingStep';

export const router = Router();

router.use(authMiddleware);
router.use(coupleSpaceMiddleware);

router.patch('/:id/check', checkCookingStep);
