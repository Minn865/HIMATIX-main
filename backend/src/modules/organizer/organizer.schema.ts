import { z } from 'zod';

export const organizerEventParamsSchema = z.object({
  eventId: z.string().uuid(),
});

export const organizerTicketTypeParamsSchema = z.object({
  eventId: z.string().uuid(),
  ticketTypeId: z.string().uuid(),
});

const eventFields = {
  organizerId: z.string().uuid(),
  categoryId: z.string().uuid(),
  title: z.string().trim().min(3).max(180),
  summary: z.string().trim().max(300).nullish(),
  description: z.string().trim().max(5000).nullish(),
  bannerUrl: z.string().trim().url().max(500).nullish(),
  venueName: z.string().trim().max(150).nullish(),
  venueAddress: z.string().trim().max(300).nullish(),
  city: z.string().trim().max(100).nullish(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  timezone: z.string().trim().max(64).default('Asia/Jakarta'),
};

export const createOrganizerEventSchema = z.object(eventFields);

export const updateOrganizerEventSchema = z
  .object({
    ...eventFields,
    organizerId: z.string().uuid().optional(),
    status: z.enum(['draft', 'published', 'cancelled']).optional(),
  })
  .partial();

export type CreateOrganizerEventInput = z.infer<typeof createOrganizerEventSchema>;
export type UpdateOrganizerEventInput = z.infer<typeof updateOrganizerEventSchema>;

export const organizerEventsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(['draft', 'published', 'cancelled']).optional(),
  q: z.string().trim().max(100).optional(),
});

export type OrganizerEventsQuery = z.infer<typeof organizerEventsQuerySchema>;

export const ticketTypeFields = {
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(300).nullish(),
  price: z.coerce.number().int().min(0).max(100_000_000),
  quota: z.coerce.number().int().min(1).max(100_000),
  maxPerOrder: z.coerce.number().int().min(1).max(10).default(4),
  salesStart: z.coerce.date().nullish(),
  salesEnd: z.coerce.date().nullish(),
  status: z.enum(['active', 'inactive']).default('active'),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
};

export const createTicketTypeSchema = z.object(ticketTypeFields);
export const updateTicketTypeSchema = z.object(ticketTypeFields).partial();

export type CreateTicketTypeInput = z.infer<typeof createTicketTypeSchema>;
export type UpdateTicketTypeInput = z.infer<typeof updateTicketTypeSchema>;

export const organizerOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(['pending', 'paid', 'cancelled', 'expired', 'refunded']).optional(),
  eventId: z.string().uuid().optional(),
  q: z.string().trim().max(100).optional(),
});

export type OrganizerOrdersQuery = z.infer<typeof organizerOrdersQuerySchema>;

export const organizerOrderParamsSchema = z.object({
  orderId: z.string().uuid(),
});
