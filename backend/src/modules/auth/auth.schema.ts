import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama minimal 2 karakter.')
    .max(120, 'Nama maksimal 120 karakter.'),
  email: z.string().trim().toLowerCase().email('Format email tidak valid.'),
  password: z
    .string()
    .min(8, 'Password minimal 8 karakter.')
    .max(72, 'Password maksimal 72 karakter.')
    .regex(/[A-Za-z]/, 'Password harus mengandung huruf.')
    .regex(/[0-9]/, 'Password harus mengandung angka.'),
  phone: z
    .string()
    .trim()
    .min(8, 'Nomor telepon minimal 8 karakter.')
    .max(32, 'Nomor telepon maksimal 32 karakter.')
    .optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Format email tidak valid.'),
  password: z.string().min(1, 'Password wajib diisi.').max(72),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
