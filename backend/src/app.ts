import path from 'path';
import express from 'express';
import cors from 'cors';
import { config } from './config';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { router as indexRouter } from './routes/index';
import { router as authRouter } from './routes/auth';
import { router as userRouter } from './routes/user';
import { router as coupleRouter } from './routes/couple';
import { router as dishRouter } from './routes/dish';
import { router as orderRouter } from './routes/order';
import { router as shoppingItemRouter } from './routes/shoppingItem';
import { router as cookingStepRouter } from './routes/cookingStep';
import { router as uploadRouter } from './routes/upload';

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
app.use('/api/uploads', uploadRouter);

// 已上传的图片。文件名是随机的且内容不会改变，可以长期缓存
app.use('/uploads', express.static(config.uploadDir, {
  index: false,
  immutable: true,
  maxAge: '365d',
  setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
}));

// 默认菜品的照片，随代码一起发布
app.use('/photos', express.static(path.join(__dirname, '..', 'assets', 'dishes'), { index: false, maxAge: '30d' }));

// 健康检查
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// 未匹配的路由与全局错误处理
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
