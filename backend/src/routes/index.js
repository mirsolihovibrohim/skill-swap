import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import adminRoutes from './admin.routes.js';
import swapRoutes from './swap.routes.js';
import telegramRoutes from './telegram.routes.js';

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));

router.get('/health/db', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'error',
    database: mongoose.connection.name,
  });
});

router.use('/auth', authRoutes);
router.use('/telegram', telegramRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);
router.use('/swaps', swapRoutes);

export default router;