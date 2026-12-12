import { z } from 'zod';

export const listEventsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(48).default(12),
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(90).optional(),
  city: z.string().trim().max(100).optional(),
  sort: z.enum(['soonest', 'latest']).default('soonest'),
  featured: z.enum(['true', 'false']).optional(),
});

export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;

export const eventSlugParamsSchema = z.object({
  slug: z.string().trim().min(1).max(200),
});
