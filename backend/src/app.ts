import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler';
import { router as indexRouter } from './routes/index';
import { router as authRouter } from './routes/auth';
import { router as userRouter } from './routes/user';
import { router as coupleRouter } from './routes/couple';

const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 路由
app.use('/api', indexRouter);
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/couple', coupleRouter);

// 健康检查
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// 全局错误处理
app.use(errorHandler);

export default app;
