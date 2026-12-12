import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { env } from './config/env';
import { logger } from './config/logger';
import { errorHandler, notFound } from './middleware/error';
import { authRouter } from './modules/auth/auth.routes';
import { usersRouter } from './modules/users/users.routes';
import { adminRouter } from './modules/admin/admin.routes';
import { eventCategoriesRouter, eventsRouter } from './modules/events/events.routes';
import { ordersRouter, ticketsRouter } from './modules/orders/orders.routes';
import { organizerRouter } from './modules/organizer/organizer.routes';
import { checkinRouter } from './modules/checkin/checkin.routes';
import { healthRouter } from './modules/health/health.routes';

export function createApp(): express.Express {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(
    pinoHttp({
      logger,
      autoLogging: !env.isTest,
    }),
  );

  app.use('/api/v1/health', healthRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/users', usersRouter);
  app.use('/api/v1/admin', adminRouter);
  app.use('/api/v1/events', eventsRouter);
  app.use('/api/v1/event-categories', eventCategoriesRouter);
  app.use('/api/v1/orders', ordersRouter);
  app.use('/api/v1/tickets', ticketsRouter);
  app.use('/api/v1/organizer', organizerRouter);
  app.use('/api/v1/checkin', checkinRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
