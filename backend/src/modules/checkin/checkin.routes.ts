import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { checkinLimiter } from '../../middleware/rateLimit';
import {
  checkinRecentQuerySchema,
  checkinSummaryQuerySchema,
  checkinValidateSchema,
} from './checkin.schema';
import * as controller from './checkin.controller';

export const checkinRouter = Router();

checkinRouter.use(authenticate, authorize('ticket:checkin'));

checkinRouter.get('/events', asyncHandler(controller.events));
checkinRouter.get(
  '/summary',
  validate(checkinSummaryQuerySchema, 'query'),
  asyncHandler(controller.summary),
);
checkinRouter.get(
  '/recent',
  validate(checkinRecentQuerySchema, 'query'),
  asyncHandler(controller.recent),
);
checkinRouter.post(
  '/validate',
  checkinLimiter,
  validate(checkinValidateSchema),
  asyncHandler(controller.validate),
);
