import { Router } from 'express';
import { db } from '../../database/knex';
import { env } from '../../config/env';
import { asyncHandler } from '../../utils/asyncHandler';

export const healthRouter = Router();

healthRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    let database: 'up' | 'down' = 'down';

    try {
      await db.raw('SELECT 1');
      database = 'up';
    } catch {
      database = 'down';
    }

    res.status(database === 'up' ? 200 : 503).json({
      success: database === 'up',
      data: {
        status: database === 'up' ? 'ok' : 'degraded',
        database,
        environment: env.NODE_ENV,
        uptime: Number(process.uptime().toFixed(2)),
        timestamp: new Date().toISOString(),
      },
    });
  }),
);
