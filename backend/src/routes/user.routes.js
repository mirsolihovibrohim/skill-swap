import { Router } from 'express';
import * as ctrl from '../controllers/user.controller.js';
import validate from '../middlewares/validate.js';
import { authenticate } from '../middlewares/auth.js';
import { updateProfileSchema, skillSchema } from '../validators/auth.validators.js';

const router = Router();
router.use(authenticate);

router.get('/', ctrl.search);
router.get('/me', ctrl.getMe);
router.patch('/me', validate(updateProfileSchema), ctrl.updateMe);
router.post('/me/skills', validate(skillSchema), ctrl.addSkill);
router.delete('/me/skills/:skillId', ctrl.removeSkill);

export default router;