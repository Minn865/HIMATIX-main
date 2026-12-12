import type { Knex } from 'knex';
import { db } from '../../database/knex';
import { sha256 } from '../../utils/ids';
import type { AuthenticatedUser, AuthContext, RoleAssignment } from '../../types/auth';

export interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  phone: string | null;
  avatar_url: string | null;
  status: string;
  email_verified_at: Date | null;
  last_login_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface RefreshTokenRow {
  id: number;
  user_id: string;
  token_hash: string;
  family_id: string;
  user_agent: string | null;
  ip_address: string | null;
  expires_at: Date;
  revoked_at: Date | null;
  replaced_by_id: number | null;
  created_at: Date;
}

export function toPublicUser(row: UserRow): AuthenticatedUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    avatarUrl: row.avatar_url,
    status: row.status,
    createdAt: toIso(row.created_at),
  };
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export async function findUserByEmail(email: string): Promise<UserRow | undefined> {
  return db<UserRow>('users').where({ email: email.toLowerCase() }).first();
}

export async function findUserById(id: string): Promise<UserRow | undefined> {
  return db<UserRow>('users').where({ id }).first();
}

export async function loadAuthContext(userId: string): Promise<AuthContext | null> {
  const userRow = await findUserById(userId);
  if (!userRow) {
    return null;
  }

  return {
    user: toPublicUser(userRow),
    ...(await loadAuthorization(userId)),
  };
}

export async function loadAuthorization(
  userId: string,
): Promise<{ roles: RoleAssignment[]; permissions: string[]; organizerIds: string[] }> {
  const [platformRoles, organizerRoles] = await Promise.all([
    db('user_roles as ur')
      .join('roles as r', 'r.id', 'ur.role_id')
      .where('ur.user_id', userId)
      .select('r.key as key'),
    db('organizer_member_roles as omr')
      .join('roles as r', 'r.id', 'omr.role_id')
      .where('omr.user_id', userId)
      .select('r.key as key', 'omr.organizer_id as organizerId'),
  ]);

  const roleAssignments: RoleAssignment[] = [
    ...platformRoles.map((row: { key: string }) => ({ key: row.key, organizerId: null })),
    ...organizerRoles.map((row: { key: string; organizerId: string }) => ({
      key: row.key,
      organizerId: row.organizerId,
    })),
  ];

  const [platformPermissions, organizerPermissions] = await Promise.all([
    db('user_roles as ur')
      .join('role_permissions as rp', 'rp.role_id', 'ur.role_id')
      .join('permissions as p', 'p.id', 'rp.permission_id')
      .where('ur.user_id', userId)
      .distinct('p.key as key'),
    db('organizer_member_roles as omr')
      .join('role_permissions as rp', 'rp.role_id', 'omr.role_id')
      .join('permissions as p', 'p.id', 'rp.permission_id')
      .where('omr.user_id', userId)
      .distinct('p.key as key'),
  ]);

  const permissions = Array.from(
    new Set([
      ...platformPermissions.map((row: { key: string }) => row.key),
      ...organizerPermissions.map((row: { key: string }) => row.key),
    ]),
  ).sort();

  const organizerIds = Array.from(
    new Set(roleAssignments.map((role) => role.organizerId).filter((id): id is string => !!id)),
  );

  return { roles: roleAssignments, permissions, organizerIds };
}

export async function createUser(
  trx: Knex.Transaction,
  input: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    phone: string | null;
  },
): Promise<void> {
  const now = new Date();
  await trx('users').insert({
    id: input.id,
    name: input.name,
    email: input.email.toLowerCase(),
    password_hash: input.passwordHash,
    phone: input.phone,
    status: 'active',
    created_at: now,
    updated_at: now,
  });
}

export async function assignRole(
  executor: Knex | Knex.Transaction,
  userId: string,
  roleKey: string,
  organizerId: string | null = null,
): Promise<void> {
  const role = await executor('roles').where({ key: roleKey }).first<{ id: string }>();
  if (!role) {
    throw new Error(`Role "${roleKey}" tidak ditemukan`);
  }

  if (organizerId) {
    const now = new Date();
    await executor('organizer_members')
      .insert({ organizer_id: organizerId, user_id: userId, created_at: now })
      .onConflict()
      .ignore();

    await executor('organizer_member_roles')
      .insert({
        organizer_id: organizerId,
        user_id: userId,
        role_id: role.id,
        created_at: now,
      })
      .onConflict()
      .ignore();
    return;
  }

  await executor('user_roles')
    .insert({
      user_id: userId,
      role_id: role.id,
      created_at: new Date(),
    })
    .onConflict()
    .ignore();
}

export async function updateLastLogin(userId: string): Promise<void> {
  await db('users').where({ id: userId }).update({ last_login_at: new Date() });
}

export async function insertRefreshToken(
  data: {
    userId: string;
    token: string;
    familyId: string;
    userAgent: string | null;
    ipAddress: string | null;
    expiresAt: Date;
  },
  trx: Knex | Knex.Transaction = db,
): Promise<number> {
  const [id] = await trx('refresh_tokens').insert({
    user_id: data.userId,
    token_hash: sha256(data.token),
    family_id: data.familyId,
    user_agent: data.userAgent,
    ip_address: data.ipAddress,
    expires_at: data.expiresAt,
    created_at: new Date(),
  });

  return Number(id);
}

export async function findRefreshTokenByHash(
  tokenHash: string,
): Promise<RefreshTokenRow | undefined> {
  return db<RefreshTokenRow>('refresh_tokens').where({ token_hash: tokenHash }).first();
}

export async function revokeRefreshToken(
  id: number,
  replacedById: number | null = null,
): Promise<void> {
  await db('refresh_tokens')
    .where({ id })
    .whereNull('revoked_at')
    .update({ revoked_at: new Date(), replaced_by_id: replacedById });
}

export async function revokeFamily(familyId: string): Promise<void> {
  await db('refresh_tokens')
    .where({ family_id: familyId })
    .whereNull('revoked_at')
    .update({ revoked_at: new Date() });
}

export async function revokeAllForUser(userId: string): Promise<void> {
  await db('refresh_tokens').where({ user_id: userId }).whereNull('revoked_at').update({
    revoked_at: new Date(),
  });
}
