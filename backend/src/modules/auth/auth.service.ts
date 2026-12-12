import type { Knex } from 'knex';
import { db } from '../../database/knex';
import { env } from '../../config/env';
import { ConflictError, UnauthorizedError } from '../../utils/errors';
import { generateOpaqueToken, sha256, uuid } from '../../utils/ids';
import { hashPassword, verifyPassword } from '../../utils/password';
import { recordAudit } from '../../utils/audit';
import { signAccessToken } from '../../utils/tokens';
import type { AuthenticatedUser, AuthContext, RequestMeta, RoleAssignment } from '../../types/auth';
import * as repo from './auth.repository';

export interface AuthSession {
  user: AuthenticatedUser;
  roles: RoleAssignment[];
  permissions: string[];
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
}

async function issueSession(
  userId: string,
  meta: RequestMeta,
  familyId?: string,
  trx: typeof db | Knex.Transaction = db,
): Promise<AuthSession> {
  const context = await repo.loadAuthContext(userId);
  if (!context) {
    throw new UnauthorizedError('Akun tidak ditemukan.');
  }

  const refreshToken = generateOpaqueToken();
  const refreshExpiresAt = new Date(Date.now() + env.refreshTokenTtlMs);

  await repo.insertRefreshToken(
    {
      userId,
      token: refreshToken,
      familyId: familyId ?? uuid(),
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
      expiresAt: refreshExpiresAt,
    },
    trx,
  );

  return {
    user: context.user,
    roles: context.roles,
    permissions: context.permissions,
    accessToken: signAccessToken(userId),
    refreshToken,
    refreshExpiresAt,
  };
}

export async function register(
  input: { name: string; email: string; password: string; phone?: string },
  meta: RequestMeta,
): Promise<AuthSession> {
  const passwordHash = await hashPassword(input.password);
  const userId = uuid();

  try {
    await db.transaction(async (trx) => {
      const existing = await trx('users').where({ email: input.email }).first();
      if (existing) {
        throw new ConflictError('Email sudah terdaftar. Silakan masuk atau gunakan email lain.');
      }

      await repo.createUser(trx, {
        id: userId,
        name: input.name,
        email: input.email,
        passwordHash,
        phone: input.phone ?? null,
      });

      await repo.assignRole(trx, userId, 'customer');
    });
  } catch (error) {
    if (isDuplicateEntry(error)) {
      throw new ConflictError('Email sudah terdaftar. Silakan masuk atau gunakan email lain.');
    }
    throw error;
  }

  await recordAudit({
    actorUserId: userId,
    action: 'auth.register',
    targetType: 'user',
    targetId: userId,
    meta,
  });

  return issueSession(userId, meta);
}

export async function login(
  input: { email: string; password: string },
  meta: RequestMeta,
): Promise<AuthSession> {
  const user = await repo.findUserByEmail(input.email);

  if (!user) {
    throw new UnauthorizedError('Email atau password salah.');
  }

  const passwordValid = await verifyPassword(user.password_hash, input.password);
  if (!passwordValid) {
    throw new UnauthorizedError('Email atau password salah.');
  }

  if (user.status !== 'active') {
    throw new UnauthorizedError('Akun ini sedang tidak dapat digunakan. Hubungi dukungan HIMATIX.');
  }

  await repo.updateLastLogin(user.id);

  await recordAudit({
    actorUserId: user.id,
    action: 'auth.login',
    targetType: 'user',
    targetId: user.id,
    meta,
  });

  return issueSession(user.id, meta);
}

export async function refresh(rawToken: string, meta: RequestMeta): Promise<AuthSession> {
  const tokenHash = sha256(rawToken);
  const row = await repo.findRefreshTokenByHash(tokenHash);

  if (!row || row.expires_at.getTime() <= Date.now()) {
    throw new UnauthorizedError('Sesi sudah berakhir. Silakan masuk kembali.');
  }

  if (row.revoked_at) {
    await repo.revokeFamily(row.family_id);
    await recordAudit({
      actorUserId: row.user_id,
      action: 'auth.refresh_reuse_detected',
      targetType: 'user',
      targetId: row.user_id,
      meta,
    });
    throw new UnauthorizedError('Sesi tidak valid. Silakan masuk kembali.');
  }

  const newToken = generateOpaqueToken();
  const expiresAt = new Date(Date.now() + env.refreshTokenTtlMs);

  const rotated = await db.transaction(async (trx) => {
    const affected = await trx('refresh_tokens')
      .where({ id: row.id })
      .whereNull('revoked_at')
      .update({ revoked_at: new Date() });

    if (!affected) {
      return false;
    }

    const newId = await repo.insertRefreshToken(
      {
        userId: row.user_id,
        token: newToken,
        familyId: row.family_id,
        userAgent: meta.userAgent,
        ipAddress: meta.ipAddress,
        expiresAt,
      },
      trx,
    );

    await trx('refresh_tokens').where({ id: row.id }).update({ replaced_by_id: newId });
    return true;
  });

  if (!rotated) {
    await repo.revokeFamily(row.family_id);
    throw new UnauthorizedError('Sesi tidak valid. Silakan masuk kembali.');
  }

  const context: AuthContext | null = await repo.loadAuthContext(row.user_id);
  if (!context || context.user.status !== 'active') {
    await repo.revokeFamily(row.family_id);
    throw new UnauthorizedError('Akun tidak dapat digunakan.');
  }

  return {
    user: context.user,
    roles: context.roles,
    permissions: context.permissions,
    accessToken: signAccessToken(row.user_id),
    refreshToken: newToken,
    refreshExpiresAt: expiresAt,
  };
}

export async function logout(rawToken: string | undefined, meta: RequestMeta): Promise<void> {
  if (!rawToken) {
    return;
  }

  const row = await repo.findRefreshTokenByHash(sha256(rawToken));
  if (!row) {
    return;
  }

  await repo.revokeRefreshToken(row.id);
  await recordAudit({
    actorUserId: row.user_id,
    action: 'auth.logout',
    targetType: 'user',
    targetId: row.user_id,
    meta,
  });
}

function isDuplicateEntry(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === 'ER_DUP_ENTRY'
  );
}
