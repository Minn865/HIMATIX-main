import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { orderWriteLimiter, publicReadLimiter } from '../../middleware/rateLimit';
import {
  createOrderSchema,
  listOrdersQuerySchema,
  listTicketsQuerySchema,
  orderIdParamsSchema,
  payOrderSchema,
  ticketCodeParamsSchema,
} from './orders.schema';
import * as controller from './orders.controller';

export const ordersRouter = Router();
export const ticketsRouter = Router();

ordersRouter.use(authenticate);

ordersRouter.post(
  '/',
  orderWriteLimiter,
  validate(createOrderSchema),
  asyncHandler(controller.create),
);
ordersRouter.get(
  '/',
  publicReadLimiter,
  validate(listOrdersQuerySchema, 'query'),
  asyncHandler(controller.listMine),
);
ordersRouter.get(
  '/:orderId',
  validate(orderIdParamsSchema, 'params'),
  asyncHandler(controller.detailMine),
);
ordersRouter.post(
  '/:orderId/pay',
  orderWriteLimiter,
  validate(orderIdParamsSchema, 'params'),
  validate(payOrderSchema),
  asyncHandler(controller.pay),
);
ordersRouter.post(
  '/:orderId/cancel',
  orderWriteLimiter,
  validate(orderIdParamsSchema, 'params'),
  asyncHandler(controller.cancel),
);

ticketsRouter.use(authenticate);
ticketsRouter.get(
  '/',
  publicReadLimiter,
  validate(listTicketsQuerySchema, 'query'),
  asyncHandler(controller.listTickets),
);
ticketsRouter.get(
  '/:code',
  validate(ticketCodeParamsSchema, 'params'),
  asyncHandler(controller.ticketDetail),
);
