import { z } from 'zod';

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Nama minimal 2 karakter.')
      .max(120, 'Nama maksimal 120 karakter.')
      .optional(),
    phone: z
      .union([
        z.string().trim().min(8, 'Nomor telepon minimal 8 karakter.').max(32),
        z.literal(''),
        z.null(),
      ])
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Tidak ada data yang diubah.',
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
