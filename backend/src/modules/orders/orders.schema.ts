import { z } from 'zod';

export const orderIdParamsSchema = z.object({
  orderId: z.string().uuid(),
});

export const attendeeSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(190).optional(),
});

export const createOrderSchema = z.object({
  eventId: z.string().uuid(),
  items: z
    .array(
      z.object({
        ticketTypeId: z.string().uuid(),
        quantity: z.coerce.number().int().min(1).max(10),
        attendees: z.array(attendeeSchema).max(10).optional(),
      }),
    )
    .min(1)
    .max(10),
  buyer: z
    .object({
      name: z.string().trim().min(2).max(120).optional(),
      email: z.string().trim().email().max(190).optional(),
      phone: z.string().trim().max(30).optional(),
    })
    .optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const payOrderSchema = z.object({
  method: z.enum(['qris', 'bank_transfer', 'ewallet']),
});

export type PayOrderInput = z.infer<typeof payOrderSchema>;

export const listOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(['pending', 'paid', 'cancelled', 'expired', 'refunded']).optional(),
});

export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>;

export const listTicketsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(['valid', 'checked_in', 'void']).optional(),
});

export type ListTicketsQuery = z.infer<typeof listTicketsQuerySchema>;

export const ticketCodeParamsSchema = z.object({
  code: z.string().trim().min(4).max(32),
});
