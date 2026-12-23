import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import env from './config/env.js';
import routes from './routes/index.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

const app = express();

// Сюда бот добавит webhook (до express.json: Telegraf сам читает тело запроса)
export const botRouter = express.Router();

// За прокси хостинга (Render и т.п.) нужно, чтобы rate limit видел настоящий IP
app.set('trust proxy', env.trustProxy);

app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl, // только наш фронтенд, а не "всем подряд"
    credentials: true, // разрешаем cookie
  })
);
app.use(morgan(env.isProd ? 'combined' : 'dev'));
app.use(botRouter);
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.get('/', (req, res) => res.send('Skill Swap API работает'));
app.use('/api', apiLimiter, routes);

app.use(notFound);
app.use(errorHandler);

export default app;
