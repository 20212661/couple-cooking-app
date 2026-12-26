import express from 'express';
import cors from 'cors';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { router as indexRouter } from './routes/index';
import { router as authRouter } from './routes/auth';
import { router as userRouter } from './routes/user';
import { router as coupleRouter } from './routes/couple';
import { router as dishRouter } from './routes/dish';
import { router as orderRouter } from './routes/order';
import { router as shoppingItemRouter } from './routes/shoppingItem';
import { router as cookingStepRouter } from './routes/cookingStep';

const app = express();

// 中间件
app.use(cors());
app.use(express.json());
// Express 5 在没有请求体时 req.body 为 undefined，统一成空对象，避免控制器解构时抛 500
app.use((req, _res, next) => {
  req.body ??= {};
  next();
});

// 路由
app.use('/api', indexRouter);
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/couple', coupleRouter);
app.use('/api/dishes', dishRouter);
app.use('/api/orders', orderRouter);
app.use('/api/shopping-items', shoppingItemRouter);
app.use('/api/cooking-steps', cookingStepRouter);

// 健康检查
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// 未匹配的路由与全局错误处理
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
