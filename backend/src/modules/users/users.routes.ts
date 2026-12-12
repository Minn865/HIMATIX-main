import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { updateProfileSchema } from './users.schema';
import * as controller from './users.controller';

export const usersRouter = Router();

usersRouter.patch('/me', authenticate, validate(updateProfileSchema), asyncHandler(controller.updateMe));
