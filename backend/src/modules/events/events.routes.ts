import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../middleware/validate';
import { publicReadLimiter } from '../../middleware/rateLimit';
import { listEventsQuerySchema } from './events.schema';
import * as controller from './events.controller';

export const eventsRouter = Router();
export const eventCategoriesRouter = Router();

eventsRouter.get('/', publicReadLimiter, validate(listEventsQuerySchema, 'query'), asyncHandler(controller.list));
eventsRouter.get('/:slug', publicReadLimiter, asyncHandler(controller.detail));

eventCategoriesRouter.get('/', publicReadLimiter, asyncHandler(controller.categories));
