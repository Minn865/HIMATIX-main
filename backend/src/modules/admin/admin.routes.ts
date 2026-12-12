import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import {
  adminOrganizerParamsSchema,
  adminUserParamsSchema,
  adminUsersQuerySchema,
  updateOrganizerStatusSchema,
  updateUserStatusSchema,
} from './admin.schema';
import * as controller from './admin.controller';

export const adminRouter = Router();

adminRouter.use(authenticate);

adminRouter.get('/overview', authorize('user:manage'), asyncHandler(controller.overview));

adminRouter.get(
  '/users',
  authorize('user:manage'),
  validate(adminUsersQuerySchema, 'query'),
  asyncHandler(controller.users),
);
adminRouter.patch(
  '/users/:userId/status',
  authorize('user:manage'),
  validate(adminUserParamsSchema, 'params'),
  validate(updateUserStatusSchema),
  asyncHandler(controller.updateUserStatus),
);

adminRouter.get(
  '/organizers',
  authorize('organizer:verify'),
  asyncHandler(controller.organizers),
);
adminRouter.patch(
  '/organizers/:organizerId/status',
  authorize('organizer:verify'),
  validate(adminOrganizerParamsSchema, 'params'),
  validate(updateOrganizerStatusSchema),
  asyncHandler(controller.updateOrganizerStatus),
);
