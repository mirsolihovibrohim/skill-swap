import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller.js';
import validate from '../middlewares/validate.js';
import { authLimiter } from '../middlewares/rateLimiter.js';
import { registerSchema, loginSchema, verifyEmailSchema, resendSchema, forgotSchema, resetSchema, changePasswordSchema } from '../validators/auth.validators.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), ctrl.register);
router.post('/verify-email', authLimiter, validate(verifyEmailSchema), ctrl.verifyEmail);
router.post('/resend-code', authLimiter, validate(resendSchema), ctrl.resendCode);
router.post('/login', authLimiter, validate(loginSchema), ctrl.login);
router.post('/forgot-password', authLimiter, validate(forgotSchema), ctrl.forgotPassword);
router.post('/reset-password', authLimiter, validate(resetSchema), ctrl.resetPassword);
router.post('/change-password', authLimiter, authenticate, validate(changePasswordSchema), ctrl.changePassword);
router.post('/refresh', ctrl.refresh);
router.post('/logout', ctrl.logout);

export default router;