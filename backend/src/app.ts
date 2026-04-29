import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler';
import { router as indexRouter } from './routes/index';

const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 路由
app.use('/api', indexRouter);

// 健康检查
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// 全局错误处理
app.use(errorHandler);

export default app;
