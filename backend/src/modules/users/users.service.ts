import { db } from '../../database/knex';
import { UnauthorizedError } from '../../utils/errors';
import { loadAuthContext } from '../auth/auth.repository';
import type { UpdateProfileInput } from './users.schema';

export async function updateProfile(userId: string, input: UpdateProfileInput) {
  const patch: Record<string, unknown> = { updated_at: new Date() };

  if (input.name !== undefined) {
    patch.name = input.name;
  }

  if (input.phone !== undefined) {
    patch.phone = input.phone === '' || input.phone === null ? null : input.phone;
  }

  await db('users').where({ id: userId }).update(patch);

  const context = await loadAuthContext(userId);
  if (!context) {
    throw new UnauthorizedError('Akun tidak ditemukan.');
  }

  return context;
}
