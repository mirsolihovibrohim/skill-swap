import { Router } from 'express';
import * as ctrl from '../controllers/telegram.controller.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();
router.use(authenticate);

router.post('/code', ctrl.createCode);
router.delete('/', ctrl.unlink);

export default router;