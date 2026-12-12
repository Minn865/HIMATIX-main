import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { loginLimiter, refreshLimiter, registerLimiter } from '../../middleware/rateLimit';
import { loginSchema, registerSchema } from './auth.schema';
import * as controller from './auth.controller';

export const authRouter = Router();

authRouter.post('/register', registerLimiter, validate(registerSchema), asyncHandler(controller.register));
authRouter.post('/login', loginLimiter, validate(loginSchema), asyncHandler(controller.login));
authRouter.post('/refresh', refreshLimiter, asyncHandler(controller.refresh));
authRouter.post('/logout', asyncHandler(controller.logout));
authRouter.get('/me', authenticate, asyncHandler(controller.me));
