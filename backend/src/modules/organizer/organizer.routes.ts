import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import {
  createOrganizerEventSchema,
  createTicketTypeSchema,
  organizerEventParamsSchema,
  organizerEventsQuerySchema,
  organizerOrderParamsSchema,
  organizerOrdersQuerySchema,
  organizerTicketTypeParamsSchema,
  updateOrganizerEventSchema,
  updateTicketTypeSchema,
} from './organizer.schema';
import * as controller from './organizer.controller';

export const organizerRouter = Router();

organizerRouter.use(authenticate);

organizerRouter.get('/overview', authorize('event:read'), asyncHandler(controller.overview));

organizerRouter.get(
  '/events',
  authorize('event:read'),
  validate(organizerEventsQuerySchema, 'query'),
  asyncHandler(controller.listEvents),
);
organizerRouter.post(
  '/events',
  authorize('event:write'),
  validate(createOrganizerEventSchema),
  asyncHandler(controller.createEvent),
);
organizerRouter.get(
  '/events/:eventId',
  authorize('event:read'),
  validate(organizerEventParamsSchema, 'params'),
  asyncHandler(controller.detailEvent),
);
organizerRouter.patch(
  '/events/:eventId',
  authorize('event:write'),
  validate(organizerEventParamsSchema, 'params'),
  validate(updateOrganizerEventSchema),
  asyncHandler(controller.updateEvent),
);
organizerRouter.delete(
  '/events/:eventId',
  authorize('event:write'),
  validate(organizerEventParamsSchema, 'params'),
  asyncHandler(controller.deleteEvent),
);

organizerRouter.get(
  '/events/:eventId/ticket-types',
  authorize('event:read'),
  validate(organizerEventParamsSchema, 'params'),
  asyncHandler(controller.listTicketTypes),
);
organizerRouter.post(
  '/events/:eventId/ticket-types',
  authorize('event:write'),
  validate(organizerEventParamsSchema, 'params'),
  validate(createTicketTypeSchema),
  asyncHandler(controller.createTicketType),
);
organizerRouter.patch(
  '/events/:eventId/ticket-types/:ticketTypeId',
  authorize('event:write'),
  validate(organizerTicketTypeParamsSchema, 'params'),
  validate(updateTicketTypeSchema),
  asyncHandler(controller.updateTicketType),
);
organizerRouter.delete(
  '/events/:eventId/ticket-types/:ticketTypeId',
  authorize('event:write'),
  validate(organizerTicketTypeParamsSchema, 'params'),
  asyncHandler(controller.deleteTicketType),
);

organizerRouter.get(
  '/orders',
  authorize('order:read'),
  validate(organizerOrdersQuerySchema, 'query'),
  asyncHandler(controller.listOrders),
);
organizerRouter.get(
  '/orders/:orderId',
  authorize('order:read'),
  validate(organizerOrderParamsSchema, 'params'),
  asyncHandler(controller.detailOrder),
);
