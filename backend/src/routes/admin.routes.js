import { Router } from 'express';
import * as ctrl from '../controllers/admin.controller.js';
import validate from '../middlewares/validate.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { adminUpdateSchema } from '../validators/admin.validators.js';

const router = Router();

// Все маршруты админки: сначала токен, потом проверка роли
router.use(authenticate, authorize('admin'));

router.get('/stats', ctrl.getStats);
router.get('/users', ctrl.listUsers);
router.patch('/users/:id', validate(adminUpdateSchema), ctrl.updateUser);

export default router;
