import { z } from 'zod';

export const adminUserParamsSchema = z.object({
  userId: z.string().uuid(),
});

export const adminOrganizerParamsSchema = z.object({
  organizerId: z.string().uuid(),
});

export const adminUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(10),
  q: z.string().trim().max(100).optional(),
  status: z.enum(['active', 'disabled']).optional(),
});

export const updateUserStatusSchema = z.object({
  status: z.enum(['active', 'disabled']),
});

export const updateOrganizerStatusSchema = z.object({
  status: z.enum(['pending', 'verified', 'rejected']),
});
