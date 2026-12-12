import type { Knex } from 'knex';
import { db } from '../../database/knex';
import type { RequestMeta } from '../../types/auth';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../utils/errors';
import { buildMeta } from '../../utils/http';
import type { PaginationMeta } from '../../utils/http';
import { recordAudit } from '../../utils/audit';
import { slugify, uuid } from '../../utils/ids';
import * as ordersService from '../orders/orders.service';
import type { OrderDetailDto, OrderSummaryDto } from '../orders/orders.service';
import type { ListOrdersQuery } from '../orders/orders.schema';
import type {
  CreateOrganizerEventInput,
  CreateTicketTypeInput,
  OrganizerEventsQuery,
  OrganizerOrdersQuery,
  UpdateOrganizerEventInput,
  UpdateTicketTypeInput,
} from './organizer.schema';

interface EventRow {
  id: string;
  organizer_id: string;
  category_id: string;
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  banner_url: string | null;
  venue_name: string | null;
  venue_address: string | null;
  city: string | null;
  starts_at: Date;
  ends_at: Date;
  timezone: string;
  status: string;
  is_featured: number | boolean;
  published_at: Date | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
  category_name: string;
  category_slug: string;
  organizer_name: string;
  ticket_type_count: number | string;
  quota_total: number | string;
  sold_total: number | string;
  paid_revenue: number | string;
}

interface TicketTypeRow {
  id: string;
  event_id: string;
  name: string;
  description: string | null;
  price: number | string;
  quota: number | string;
  sold_count: number | string;
  max_per_order: number | string;
  sales_start: Date | null;
  sales_end: Date | null;
  status: string;
  sort_order: number | string;
  created_at: Date;
  updated_at: Date;
}

export interface OrganizerTicketTypeDto {
  id: string;
  eventId: string;
  name: string;
  description: string | null;
  price: number;
  quota: number;
  soldCount: number;
  remaining: number;
  maxPerOrder: number;
  salesStart: string | null;
  salesEnd: string | null;
  status: string;
  sortOrder: number;
}

export interface OrganizerEventDto {
  id: string;
  slug: string;
  organizerId: string;
  organizerName: string;
  category: { id: string; name: string; slug: string };
  title: string;
  summary: string | null;
  description: string | null;
  bannerUrl: string | null;
  venueName: string | null;
  venueAddress: string | null;
  city: string | null;
  startsAt: string;
  endsAt: string;
  timezone: string;
  status: string;
  isFeatured: boolean;
  publishedAt: string | null;
  createdAt: string;
  ticketTypeCount: number;
  quotaTotal: number;
  soldTotal: number;
  paidRevenue: number;
  ticketTypes?: OrganizerTicketTypeDto[];
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toNullableIso(value: Date | string | null): string | null {
  return value ? toIso(value) : null;
}

function mapTicketType(row: TicketTypeRow): OrganizerTicketTypeDto {
  const quota = Number(row.quota);
  const sold = Number(row.sold_count);
  return {
    id: row.id,
    eventId: row.event_id,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    quota,
    soldCount: sold,
    remaining: Math.max(0, quota - sold),
    maxPerOrder: Number(row.max_per_order),
    salesStart: toNullableIso(row.sales_start),
    salesEnd: toNullableIso(row.sales_end),
    status: row.status,
    sortOrder: Number(row.sort_order),
  };
}

function mapEvent(row: EventRow, ticketTypes?: OrganizerTicketTypeDto[]): OrganizerEventDto {
  return {
    id: row.id,
    slug: row.slug,
    organizerId: row.organizer_id,
    organizerName: row.organizer_name,
    category: { id: row.category_id, name: row.category_name, slug: row.category_slug },
    title: row.title,
    summary: row.summary,
    description: row.description,
    bannerUrl: row.banner_url,
    venueName: row.venue_name,
    venueAddress: row.venue_address,
    city: row.city,
    startsAt: toIso(row.starts_at),
    endsAt: toIso(row.ends_at),
    timezone: row.timezone,
    status: row.status,
    isFeatured: Boolean(row.is_featured),
    publishedAt: toNullableIso(row.published_at),
    createdAt: toIso(row.created_at),
    ticketTypeCount: Number(row.ticket_type_count ?? 0),
    quotaTotal: Number(row.quota_total ?? 0),
    soldTotal: Number(row.sold_total ?? 0),
    paidRevenue: Number(row.paid_revenue ?? 0),
    ...(ticketTypes ? { ticketTypes } : {}),
  };
}

const eventColumns = [
  'e.*',
  'c.name as category_name',
  'c.slug as category_slug',
  'o.name as organizer_name',
  db.raw(
    '(select count(*) from ticket_types tt where tt.event_id = e.id) as ticket_type_count',
  ),
  db.raw(
    '(select coalesce(sum(tt.quota), 0) from ticket_types tt where tt.event_id = e.id) as quota_total',
  ),
  db.raw(
    '(select coalesce(sum(tt.sold_count), 0) from ticket_types tt where tt.event_id = e.id) as sold_total',
  ),
  db.raw(
    "(select coalesce(sum(od.total), 0) from orders od where od.event_id = e.id and od.status = 'paid') as paid_revenue",
  ),
];

function scopeGuard(organizerIds: string[]): void {
  if (organizerIds.length === 0) {
    throw new ForbiddenError('Akun tidak terhubung ke organizer mana pun.');
  }
}

async function findScopedEvent(
  eventId: string,
  organizerIds: string[],
  executor: Knex | Knex.Transaction = db,
): Promise<EventRow> {
  scopeGuard(organizerIds);
  const row = await executor('events as e')
    .join('event_categories as c', 'c.id', 'e.category_id')
    .join('organizers as o', 'o.id', 'e.organizer_id')
    .select(eventColumns)
    .where('e.id', eventId)
    .whereIn('e.organizer_id', organizerIds)
    .whereNull('e.deleted_at')
    .first<EventRow>();

  if (!row) {
    throw new NotFoundError('Event tidak ditemukan.');
  }

  return row;
}

async function uniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || 'event';
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = attempt === 0 ? base : `${base}-${attempt + 1}`;
    const exists = await db('events').where('slug', candidate).first('id');
    if (!exists) {
      return candidate;
    }
  }
  return `${base}-${uuid().slice(0, 6)}`;
}

function validateDateRange(startsAt: Date, endsAt: Date): void {
  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    throw new ValidationError('Tanggal event tidak valid.');
  }
  if (endsAt.getTime() <= startsAt.getTime()) {
    throw new ValidationError('Waktu selesai harus setelah waktu mulai.');
  }
}

export async function listEvents(
  organizerIds: string[],
  query: OrganizerEventsQuery,
): Promise<{ items: OrganizerEventDto[]; meta: PaginationMeta }> {
  scopeGuard(organizerIds);

  const build = () => {
    const base = db('events as e')
      .join('event_categories as c', 'c.id', 'e.category_id')
      .join('organizers as o', 'o.id', 'e.organizer_id')
      .whereIn('e.organizer_id', organizerIds)
      .whereNull('e.deleted_at');

    if (query.status) {
      base.where('e.status', query.status);
    }
    if (query.q) {
      const like = `%${query.q}%`;
      base.where((builder) => {
        builder.where('e.title', 'like', like).orWhere('e.city', 'like', like);
      });
    }
    return base;
  };

  const countRow = await build().count({ total: 'e.id' }).first<{ total: string | number }>();
  const total = Number(countRow?.total ?? 0);

  const rows = (await build()
    .select(eventColumns)
    .orderBy('e.starts_at', 'desc')
    .limit(query.perPage)
    .offset((query.page - 1) * query.perPage)) as EventRow[];

  return {
    items: rows.map((row) => mapEvent(row)),
    meta: buildMeta(query.page, query.perPage, total),
  };
}

export async function getEvent(
  eventId: string,
  organizerIds: string[],
): Promise<OrganizerEventDto> {
  const row = await findScopedEvent(eventId, organizerIds);
  const ticketRows = (await db('ticket_types')
    .select('*')
    .where('event_id', row.id)
    .orderBy('sort_order', 'asc')
    .orderBy('created_at', 'asc')) as TicketTypeRow[];

  return mapEvent(row, ticketRows.map(mapTicketType));
}

export async function createEvent(
  organizerIds: string[],
  input: CreateOrganizerEventInput,
  actorUserId: string,
  meta: RequestMeta,
): Promise<OrganizerEventDto> {
  scopeGuard(organizerIds);
  if (!organizerIds.includes(input.organizerId)) {
    throw new ForbiddenError('Kamu tidak memiliki akses ke organizer tersebut.');
  }

  const category = await db('event_categories').where('id', input.categoryId).first('id');
  if (!category) {
    throw new ValidationError('Kategori event tidak ditemukan.');
  }

  validateDateRange(input.startsAt, input.endsAt);

  const now = new Date();
  const eventId = uuid();
  const slug = await uniqueSlug(input.title);

  await db('events').insert({
    id: eventId,
    organizer_id: input.organizerId,
    category_id: input.categoryId,
    title: input.title,
    slug,
    summary: input.summary ?? null,
    description: input.description ?? null,
    banner_url: input.bannerUrl ?? null,
    venue_name: input.venueName ?? null,
    venue_address: input.venueAddress ?? null,
    city: input.city ?? null,
    starts_at: input.startsAt,
    ends_at: input.endsAt,
    timezone: input.timezone,
    status: 'draft',
    is_featured: false,
    published_at: null,
    created_at: now,
    updated_at: now,
  });

  await recordAudit({
    actorUserId,
    action: 'organizer.event.create',
    targetType: 'event',
    targetId: eventId,
    metadata: { title: input.title },
    meta,
  });

  return getEvent(eventId, organizerIds);
}

export async function updateEvent(
  eventId: string,
  organizerIds: string[],
  input: UpdateOrganizerEventInput,
  actorUserId: string,
  permissions: string[],
  meta: RequestMeta,
): Promise<OrganizerEventDto> {
  const existing = await findScopedEvent(eventId, organizerIds);

  if (input.organizerId && !organizerIds.includes(input.organizerId)) {
    throw new ForbiddenError('Kamu tidak memiliki akses ke organizer tersebut.');
  }

  const startsAt = input.startsAt ?? new Date(existing.starts_at);
  const endsAt = input.endsAt ?? new Date(existing.ends_at);
  validateDateRange(startsAt, endsAt);

  if (input.categoryId) {
    const category = await db('event_categories').where('id', input.categoryId).first('id');
    if (!category) {
      throw new ValidationError('Kategori event tidak ditemukan.');
    }
  }

  if (input.status === 'published' && !permissions.includes('event:publish')) {
    throw new ForbiddenError('Peranmu tidak dapat mempublikasikan event.');
  }

  if (input.status === 'published' && existing.status !== 'published') {
    const activeTypes = await db('ticket_types')
      .where('event_id', eventId)
      .where('status', 'active')
      .count({ total: 'id' })
      .first<{ total: string | number }>();
    if (Number(activeTypes?.total ?? 0) === 0) {
      throw new ConflictError('Tambahkan minimal satu tipe tiket aktif sebelum mempublikasikan event.');
    }
  }

  const patch: Record<string, unknown> = { updated_at: new Date() };
  if (input.organizerId !== undefined) patch.organizer_id = input.organizerId;
  if (input.categoryId !== undefined) patch.category_id = input.categoryId;
  if (input.title !== undefined) patch.title = input.title;
  if (input.summary !== undefined) patch.summary = input.summary;
  if (input.description !== undefined) patch.description = input.description;
  if (input.bannerUrl !== undefined) patch.banner_url = input.bannerUrl;
  if (input.venueName !== undefined) patch.venue_name = input.venueName;
  if (input.venueAddress !== undefined) patch.venue_address = input.venueAddress;
  if (input.city !== undefined) patch.city = input.city;
  if (input.startsAt !== undefined) patch.starts_at = input.startsAt;
  if (input.endsAt !== undefined) patch.ends_at = input.endsAt;
  if (input.timezone !== undefined) patch.timezone = input.timezone;

  if (input.status !== undefined) {
    patch.status = input.status;
    if (input.status === 'published' && !existing.published_at) {
      patch.published_at = new Date();
    }
  }

  await db('events').where('id', eventId).update(patch);

  await recordAudit({
    actorUserId,
    action: 'organizer.event.update',
    targetType: 'event',
    targetId: eventId,
    metadata: { status: input.status ?? existing.status },
    meta,
  });

  return getEvent(eventId, organizerIds);
}

export async function deleteEvent(
  eventId: string,
  organizerIds: string[],
  actorUserId: string,
  meta: RequestMeta,
): Promise<void> {
  await findScopedEvent(eventId, organizerIds);

  const orderCount = await db('orders')
    .where('event_id', eventId)
    .whereIn('status', ['pending', 'paid'])
    .count({ total: 'id' })
    .first<{ total: string | number }>();

  if (Number(orderCount?.total ?? 0) > 0) {
    throw new ConflictError('Event yang sudah memiliki pesanan tidak dapat dihapus.');
  }

  await db('events').where('id', eventId).update({
    deleted_at: new Date(),
    updated_at: new Date(),
  });

  await recordAudit({
    actorUserId,
    action: 'organizer.event.delete',
    targetType: 'event',
    targetId: eventId,
    meta,
  });
}

export async function listTicketTypes(
  eventId: string,
  organizerIds: string[],
): Promise<OrganizerTicketTypeDto[]> {
  await findScopedEvent(eventId, organizerIds);
  const rows = (await db('ticket_types')
    .select('*')
    .where('event_id', eventId)
    .orderBy('sort_order', 'asc')
    .orderBy('created_at', 'asc')) as TicketTypeRow[];
  return rows.map(mapTicketType);
}

function validateTicketSalesWindow(salesStart?: Date | null, salesEnd?: Date | null): void {
  if (salesStart && salesEnd && salesEnd.getTime() <= salesStart.getTime()) {
    throw new ValidationError('Waktu berakhir penjualan harus setelah waktu mulai.');
  }
}

export async function createTicketType(
  eventId: string,
  organizerIds: string[],
  input: CreateTicketTypeInput,
  actorUserId: string,
  meta: RequestMeta,
): Promise<OrganizerTicketTypeDto> {
  const event = await findScopedEvent(eventId, organizerIds);
  validateTicketSalesWindow(input.salesStart, input.salesEnd);

  const id = uuid();
  const now = new Date();

  await db('ticket_types').insert({
    id,
    event_id: event.id,
    name: input.name,
    description: input.description ?? null,
    price: input.price,
    quota: input.quota,
    sold_count: 0,
    max_per_order: input.maxPerOrder,
    sales_start: input.salesStart ?? null,
    sales_end: input.salesEnd ?? null,
    status: input.status,
    sort_order: input.sortOrder,
    created_at: now,
    updated_at: now,
  });

  await recordAudit({
    actorUserId,
    action: 'organizer.ticket_type.create',
    targetType: 'ticket_type',
    targetId: id,
    metadata: { eventId, name: input.name },
    meta,
  });

  const created = await db('ticket_types').where('id', id).first<TicketTypeRow>();
  return mapTicketType(created as TicketTypeRow);
}

export async function updateTicketType(
  eventId: string,
  ticketTypeId: string,
  organizerIds: string[],
  input: UpdateTicketTypeInput,
  actorUserId: string,
  meta: RequestMeta,
): Promise<OrganizerTicketTypeDto> {
  await findScopedEvent(eventId, organizerIds);

  const existing = await db('ticket_types')
    .where('id', ticketTypeId)
    .where('event_id', eventId)
    .first<TicketTypeRow>();

  if (!existing) {
    throw new NotFoundError('Tipe tiket tidak ditemukan.');
  }

  if (input.quota !== undefined && input.quota < Number(existing.sold_count)) {
    throw new ConflictError(
      `Kuota tidak boleh lebih kecil dari tiket yang sudah terjual (${existing.sold_count}).`,
    );
  }

  validateTicketSalesWindow(
    input.salesStart === undefined ? existing.sales_start : input.salesStart,
    input.salesEnd === undefined ? existing.sales_end : input.salesEnd,
  );

  const patch: Record<string, unknown> = { updated_at: new Date() };
  if (input.name !== undefined) patch.name = input.name;
  if (input.description !== undefined) patch.description = input.description;
  if (input.price !== undefined) patch.price = input.price;
  if (input.quota !== undefined) patch.quota = input.quota;
  if (input.maxPerOrder !== undefined) patch.max_per_order = input.maxPerOrder;
  if (input.salesStart !== undefined) patch.sales_start = input.salesStart;
  if (input.salesEnd !== undefined) patch.sales_end = input.salesEnd;
  if (input.status !== undefined) patch.status = input.status;
  if (input.sortOrder !== undefined) patch.sort_order = input.sortOrder;

  await db('ticket_types').where('id', ticketTypeId).update(patch);

  await recordAudit({
    actorUserId,
    action: 'organizer.ticket_type.update',
    targetType: 'ticket_type',
    targetId: ticketTypeId,
    metadata: { eventId },
    meta,
  });

  const updated = await db('ticket_types').where('id', ticketTypeId).first<TicketTypeRow>();
  return mapTicketType(updated as TicketTypeRow);
}

export async function deleteTicketType(
  eventId: string,
  ticketTypeId: string,
  organizerIds: string[],
  actorUserId: string,
  meta: RequestMeta,
): Promise<void> {
  await findScopedEvent(eventId, organizerIds);

  const existing = await db('ticket_types')
    .where('id', ticketTypeId)
    .where('event_id', eventId)
    .first<TicketTypeRow>();

  if (!existing) {
    throw new NotFoundError('Tipe tiket tidak ditemukan.');
  }
  if (Number(existing.sold_count) > 0) {
    throw new ConflictError('Tipe tiket yang sudah terjual tidak dapat dihapus. Nonaktifkan saja.');
  }

  await db('ticket_types').where('id', ticketTypeId).delete();

  await recordAudit({
    actorUserId,
    action: 'organizer.ticket_type.delete',
    targetType: 'ticket_type',
    targetId: ticketTypeId,
    metadata: { eventId },
    meta,
  });
}

export interface OrganizerOverviewDto {
  events: number;
  publishedEvents: number;
  draftEvents: number;
  ticketQuota: number;
  ticketsReserved: number;
  ticketsSold: number;
  paidOrders: number;
  pendingOrders: number;
  revenue: number;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    buyerName: string;
    eventTitle: string;
    total: number;
    status: string;
    createdAt: string;
  }>;
}

export async function getOverview(organizerIds: string[]): Promise<OrganizerOverviewDto> {
  scopeGuard(organizerIds);

  const eventStats = await db('events')
    .whereIn('organizer_id', organizerIds)
    .whereNull('deleted_at')
    .select(
      db.raw('count(*) as total'),
      db.raw("sum(case when status = 'published' then 1 else 0 end) as published"),
      db.raw("sum(case when status = 'draft' then 1 else 0 end) as drafts"),
    )
    .first<{ total: string | number; published: string | number; drafts: string | number }>();

  const ticketStats = await db('ticket_types as tt')
    .join('events as e', 'e.id', 'tt.event_id')
    .whereIn('e.organizer_id', organizerIds)
    .whereNull('e.deleted_at')
    .select(
      db.raw('coalesce(sum(tt.quota), 0) as quota'),
      db.raw('coalesce(sum(tt.sold_count), 0) as reserved'),
    )
    .first<{ quota: string | number; reserved: string | number }>();

  const orderStats = await db('orders as o')
    .join('events as e', 'e.id', 'o.event_id')
    .whereIn('e.organizer_id', organizerIds)
    .whereNull('e.deleted_at')
    .select(
      db.raw("sum(case when o.status = 'paid' then 1 else 0 end) as paid_orders"),
      db.raw("sum(case when o.status = 'pending' then 1 else 0 end) as pending_orders"),
      db.raw("coalesce(sum(case when o.status = 'paid' then o.total else 0 end), 0) as revenue"),
    )
    .first<{
      paid_orders: string | number;
      pending_orders: string | number;
      revenue: string | number;
    }>();

  const paidTicketStats = await db('order_items as oi')
    .join('orders as o', 'o.id', 'oi.order_id')
    .join('events as e', 'e.id', 'o.event_id')
    .whereIn('e.organizer_id', organizerIds)
    .where('o.status', 'paid')
    .select(db.raw('coalesce(sum(oi.quantity), 0) as sold'))
    .first<{ sold: string | number }>();

  const recentRows = (await db('orders as o')
    .join('events as e', 'e.id', 'o.event_id')
    .join('users as u', 'u.id', 'o.user_id')
    .select(
      'o.id',
      'o.order_number',
      'o.total',
      'o.status',
      'o.created_at',
      'u.name as buyer_name',
      'e.title as event_title',
    )
    .whereIn('e.organizer_id', organizerIds)
    .whereNull('e.deleted_at')
    .orderBy('o.created_at', 'desc')
    .limit(5)) as Array<{
    id: string;
    order_number: string;
    total: number | string;
    status: string;
    created_at: Date;
    buyer_name: string;
    event_title: string;
  }>;

  return {
    events: Number(eventStats?.total ?? 0),
    publishedEvents: Number(eventStats?.published ?? 0),
    draftEvents: Number(eventStats?.drafts ?? 0),
    ticketQuota: Number(ticketStats?.quota ?? 0),
    ticketsReserved: Number(ticketStats?.reserved ?? 0),
    ticketsSold: Number(paidTicketStats?.sold ?? 0),
    paidOrders: Number(orderStats?.paid_orders ?? 0),
    pendingOrders: Number(orderStats?.pending_orders ?? 0),
    revenue: Number(orderStats?.revenue ?? 0),
    recentOrders: recentRows.map((row) => ({
      id: row.id,
      orderNumber: row.order_number,
      buyerName: row.buyer_name,
      eventTitle: row.event_title,
      total: Number(row.total),
      status: row.status,
      createdAt: toIso(row.created_at),
    })),
  };
}

export async function listOrders(
  organizerIds: string[],
  query: OrganizerOrdersQuery,
): Promise<{ items: OrderSummaryDto[]; meta: PaginationMeta }> {
  return ordersService.listOrganizerOrders(organizerIds, query as ListOrdersQuery & {
    eventId?: string;
    q?: string;
  });
}

export async function getOrder(
  organizerIdList: string[],
  orderId: string,
): Promise<OrderDetailDto> {
  return ordersService.getOrderForOrganizer(orderId, organizerIdList);
}
