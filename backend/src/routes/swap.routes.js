import { Router } from 'express';
import * as ctrl from '../controllers/swap.controller.js';
import validate from '../middlewares/validate.js';
import { authenticate } from '../middlewares/auth.js';
import { createSwapSchema, respondSchema, messageSchema } from '../validators/swap.validators.js';

const router = Router();
router.use(authenticate);

router.post('/', validate(createSwapSchema), ctrl.create);
router.get('/', ctrl.list);
router.patch('/:id', validate(respondSchema), ctrl.respond);
router.get('/:id/messages', ctrl.messages);
router.post('/:id/messages', validate(messageSchema), ctrl.send);

export default router;