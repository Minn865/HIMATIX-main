import { db } from '../../database/knex';
import type { RequestMeta } from '../../types/auth';
import { ConflictError, NotFoundError } from '../../utils/errors';
import { buildMeta } from '../../utils/http';
import type { PaginationMeta } from '../../utils/http';
import { recordAudit } from '../../utils/audit';

async function countTable(table: string, where?: Record<string, unknown>): Promise<number> {
  const query = db(table).count({ total: '*' });
  if (where) {
    query.where(where);
  }
  const row = await query.first<{ total: string | number }>();
  return Number(row?.total ?? 0);
}

export interface AdminOverview {
  users: number;
  organizers: number;
  pendingOrganizers: number;
  events: number;
  publishedEvents: number;
  paidOrders: number;
  pendingOrders: number;
  revenue: number;
  ticketsSold: number;
}

export async function getOverview(): Promise<AdminOverview> {
  const [
    users,
    organizers,
    events,
    publishedEvents,
    pendingOrganizers,
    paidOrders,
    pendingOrders,
    revenueRow,
    ticketsSoldRow,
  ] = await Promise.all([
    countTable('users'),
    countTable('organizers', { deleted_at: null }),
    countTable('events', { deleted_at: null }),
    countTable('events', { status: 'published' }),
    countTable('organizers', { status: 'pending', deleted_at: null }),
    countTable('orders', { status: 'paid' }),
    countTable('orders', { status: 'pending' }),
    db('orders').where('status', 'paid').sum({ total: 'total' }).first<{ total: string | number }>(),
    db('order_items as oi')
      .join('orders as o', 'o.id', 'oi.order_id')
      .where('o.status', 'paid')
      .sum({ total: 'oi.quantity' })
      .first<{ total: string | number }>(),
  ]);

  return {
    users,
    organizers,
    pendingOrganizers,
    events,
    publishedEvents,
    paidOrders,
    pendingOrders,
    revenue: Number(revenueRow?.total ?? 0),
    ticketsSold: Number(ticketsSoldRow?.total ?? 0),
  };
}

export interface AdminUserDto {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  createdAt: string;
  roles: Array<{ key: string; organizerId: string | null }>;
}

async function loadRolesForUsers(
  userIds: string[],
): Promise<Map<string, Array<{ key: string; organizerId: string | null }>>> {
  const map = new Map<string, Array<{ key: string; organizerId: string | null }>>();
  if (userIds.length === 0) {
    return map;
  }

  const [platformRoles, organizerRoles] = await Promise.all([
    db('user_roles as ur')
      .join('roles as r', 'r.id', 'ur.role_id')
      .select('ur.user_id', 'r.key')
      .whereIn('ur.user_id', userIds),
    db('organizer_member_roles as omr')
      .join('roles as r', 'r.id', 'omr.role_id')
      .select('omr.user_id', 'r.key', 'omr.organizer_id')
      .whereIn('omr.user_id', userIds),
  ]);

  (platformRoles as Array<{ user_id: string; key: string }>).forEach((row) => {
    const list = map.get(row.user_id) ?? [];
    list.push({ key: row.key, organizerId: null });
    map.set(row.user_id, list);
  });

  (
    organizerRoles as Array<{ user_id: string; key: string; organizer_id: string }>
  ).forEach((row) => {
    const list = map.get(row.user_id) ?? [];
    list.push({ key: row.key, organizerId: row.organizer_id });
    map.set(row.user_id, list);
  });

  return map;
}

export async function listUsers(query: {
  page: number;
  perPage: number;
  q?: string;
  status?: string;
}): Promise<{ items: AdminUserDto[]; meta: PaginationMeta }> {
  const build = () => {
    const base = db('users');
    if (query.status) {
      base.where('status', query.status);
    }
    if (query.q) {
      const like = `%${query.q}%`;
      base.where((builder) => {
        builder.where('name', 'like', like).orWhere('email', 'like', like);
      });
    }
    return base;
  };

  const countRow = await build().count({ total: 'id' }).first<{ total: string | number }>();
  const total = Number(countRow?.total ?? 0);

  const rows = (await build()
    .select('id', 'name', 'email', 'phone', 'status', 'created_at')
    .orderBy('created_at', 'desc')
    .limit(query.perPage)
    .offset((query.page - 1) * query.perPage)) as Array<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    status: string;
    created_at: Date;
  }>;

  const roleMap = await loadRolesForUsers(rows.map((row) => row.id));

  return {
    items: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      status: row.status,
      createdAt: row.created_at.toISOString(),
      roles: roleMap.get(row.id) ?? [],
    })),
    meta: buildMeta(query.page, query.perPage, total),
  };
}

export async function updateUserStatus(
  actorUserId: string,
  userId: string,
  status: 'active' | 'disabled',
  meta: RequestMeta,
): Promise<AdminUserDto> {
  if (actorUserId === userId) {
    throw new ConflictError('Kamu tidak dapat mengubah status akunmu sendiri.');
  }

  const user = await db('users').select('id').where('id', userId).first<{ id: string }>();
  if (!user) {
    throw new NotFoundError('Pengguna tidak ditemukan.');
  }

  await db('users').where('id', userId).update({ status, updated_at: new Date() });

  await recordAudit({
    actorUserId,
    action: 'admin.user.status',
    targetType: 'user',
    targetId: userId,
    metadata: { status },
    meta,
  });

  const row = await db('users')
    .select('id', 'name', 'email', 'phone', 'status', 'created_at')
    .where('id', userId)
    .first<{
      id: string;
      name: string;
      email: string;
      phone: string | null;
      status: string;
      created_at: Date;
    }>();

  const roleMap = await loadRolesForUsers([userId]);

  return {
    id: row!.id,
    name: row!.name,
    email: row!.email,
    phone: row!.phone,
    status: row!.status,
    createdAt: row!.created_at.toISOString(),
    roles: roleMap.get(userId) ?? [],
  };
}

export interface AdminOrganizerDto {
  id: string;
  name: string;
  slug: string;
  status: string;
  ownerName: string;
  ownerEmail: string;
  eventCount: number;
  verifiedAt: string | null;
  createdAt: string;
}

export async function listOrganizers(): Promise<AdminOrganizerDto[]> {
  const rows = (await db('organizers as o')
    .join('users as u', 'u.id', 'o.owner_user_id')
    .select(
      'o.id',
      'o.name',
      'o.slug',
      'o.status',
      'o.verified_at',
      'o.created_at',
      'u.name as owner_name',
      'u.email as owner_email',
      db.raw(
        '(select count(*) from events e where e.organizer_id = o.id and e.deleted_at is null) as event_count',
      ),
    )
    .whereNull('o.deleted_at')
    .orderBy('o.created_at', 'desc')) as Array<{
    id: string;
    name: string;
    slug: string;
    status: string;
    verified_at: Date | null;
    created_at: Date;
    owner_name: string;
    owner_email: string;
    event_count: number | string;
  }>;

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    status: row.status,
    ownerName: row.owner_name,
    ownerEmail: row.owner_email,
    eventCount: Number(row.event_count ?? 0),
    verifiedAt: row.verified_at ? row.verified_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
  }));
}

export async function updateOrganizerStatus(
  actorUserId: string,
  organizerId: string,
  status: 'pending' | 'verified' | 'rejected',
  meta: RequestMeta,
): Promise<AdminOrganizerDto> {
  const organizer = await db('organizers')
    .select('id')
    .where('id', organizerId)
    .whereNull('deleted_at')
    .first<{ id: string }>();

  if (!organizer) {
    throw new NotFoundError('Organizer tidak ditemukan.');
  }

  await db('organizers').where('id', organizerId).update({
    status,
    verified_at: status === 'verified' ? new Date() : null,
    updated_at: new Date(),
  });

  await recordAudit({
    actorUserId,
    action: 'admin.organizer.status',
    targetType: 'organizer',
    targetId: organizerId,
    metadata: { status },
    meta,
  });

  const rows = await listOrganizers();
  const updated = rows.find((row) => row.id === organizerId);
  if (!updated) {
    throw new NotFoundError('Organizer tidak ditemukan.');
  }
  return updated;
}
