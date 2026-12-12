import { z } from 'zod';

export const checkinValidateSchema = z.object({
  token: z.string().trim().min(4).max(120),
});

export const checkinSummaryQuerySchema = z.object({
  eventId: z.string().uuid().optional(),
});

export const checkinRecentQuerySchema = z.object({
  eventId: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(30).default(10),
});
