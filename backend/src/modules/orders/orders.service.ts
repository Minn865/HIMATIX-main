import type { Knex } from 'knex';
import { db } from '../../database/knex';
import type { RequestMeta } from '../../types/auth';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../utils/errors';
import { buildMeta } from '../../utils/http';
import type { PaginationMeta } from '../../utils/http';
import { generateOpaqueToken, generateOrderNumber, generateReadableCode, uuid } from '../../utils/ids';
import { recordAudit } from '../../utils/audit';
import type {
  CreateOrderInput,
  ListOrdersQuery,
  ListTicketsQuery,
  PayOrderInput,
} from './orders.schema';

const SERVICE_FEE_PER_TICKET = 2500;
const ORDER_TTL_MS = 30 * 60 * 1000;
const MAX_TICKETS_PER_ORDER = 10;

interface EventMini {
  id: string;
  slug: string;
  title: string;
  bannerUrl: string | null;
  city: string | null;
  venueName: string | null;
  startsAt: string;
  endsAt: string;
  timezone: string;
}

interface OrderRow {
  id: string;
  order_number: string;
  user_id: string;
  event_id: string;
  status: string;
  subtotal: number | string;
  service_fee: number | string;
  total: number | string;
  currency: string;
  payment_method: string | null;
  payment_reference: string | null;
  paid_at: Date | null;
  expires_at: Date;
  created_at: Date;
  updated_at: Date;
}

interface OrderListRow extends OrderRow {
  buyer_name: string;
  buyer_email: string;
  event_slug: string;
  event_title: string;
  event_banner_url: string | null;
  event_city: string | null;
  event_venue_name: string | null;
  event_starts_at: Date;
  event_ends_at: Date;
  event_timezone: string;
  item_count: number | string;
}

interface ItemRow {
  id: string;
  order_id: string;
  ticket_type_id: string;
  ticket_type_name: string;
  unit_price: number | string;
  quantity: number | string;
  subtotal: number | string;
}

interface TicketRow {
  id: string;
  code: string;
  qr_token: string;
  attendee_name: string;
  attendee_email: string | null;
  status: string;
  checked_in_at: Date | null;
  ticket_type_name: string;
}

interface TicketTypeRow {
  id: string;
  event_id: string;
  name: string;
  price: number | string;
  quota: number | string;
  sold_count: number | string;
  max_per_order: number | string;
  sales_start: Date | null;
  sales_end: Date | null;
  status: string;
}

export interface OrderSummaryDto {
  id: string;
  orderNumber: string;
  status: string;
  event: EventMini;
  buyer: { name: string; email: string };
  subtotal: number;
  serviceFee: number;
  total: number;
  currency: string;
  itemCount: number;
  paymentMethod: string | null;
  paidAt: string | null;
  expiresAt: string;
  createdAt: string;
}

export interface OrderDetailDto extends OrderSummaryDto {
  paymentReference: string | null;
  items: Array<{
    id: string;
    ticketTypeId: string;
    ticketTypeName: string;
    unitPrice: number;
    quantity: number;
    subtotal: number;
  }>;
  tickets: Array<{
    id: string;
    code: string;
    qrToken?: string;
    attendeeName: string;
    attendeeEmail: string | null;
    status: string;
    checkedInAt: string | null;
    ticketTypeName: string;
  }>;
}

export interface TicketDto {
  id: string;
  code: string;
  qrToken: string;
  attendeeName: string;
  attendeeEmail: string | null;
  status: string;
  checkedInAt: string | null;
  ticketTypeName: string;
  orderNumber: string;
  event: EventMini;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toNullableIso(value: Date | string | null): string | null {
  return value ? toIso(value) : null;
}

function mapEvent(row: OrderListRow): EventMini {
  return {
    id: row.event_id,
    slug: row.event_slug,
    title: row.event_title,
    bannerUrl: row.event_banner_url,
    city: row.event_city,
    venueName: row.event_venue_name,
    startsAt: toIso(row.event_starts_at),
    endsAt: toIso(row.event_ends_at),
    timezone: row.event_timezone,
  };
}

export function mapOrderSummary(row: OrderListRow): OrderSummaryDto {
  return {
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    event: mapEvent(row),
    buyer: { name: row.buyer_name, email: row.buyer_email },
    subtotal: Number(row.subtotal),
    serviceFee: Number(row.service_fee),
    total: Number(row.total),
    currency: row.currency,
    itemCount: Number(row.item_count ?? 0),
    paymentMethod: row.payment_method,
    paidAt: toNullableIso(row.paid_at),
    expiresAt: toIso(row.expires_at),
    createdAt: toIso(row.created_at),
  };
}

const orderListColumns = [
  'o.*',
  'u.name as buyer_name',
  'u.email as buyer_email',
  'e.slug as event_slug',
  'e.title as event_title',
  'e.banner_url as event_banner_url',
  'e.city as event_city',
  'e.venue_name as event_venue_name',
  'e.starts_at as event_starts_at',
  'e.ends_at as event_ends_at',
  'e.timezone as event_timezone',
  db.raw(
    '(select coalesce(sum(oi.quantity), 0) from order_items oi where oi.order_id = o.id) as item_count',
  ),
];

function orderBaseQuery() {
  return db('orders as o')
    .join('users as u', 'u.id', 'o.user_id')
    .join('events as e', 'e.id', 'o.event_id');
}

async function loadItems(executor: Knex | Knex.Transaction, orderId: string): Promise<ItemRow[]> {
  return executor('order_items')
    .select(
      'id',
      'order_id',
      'ticket_type_id',
      'ticket_type_name',
      'unit_price',
      'quantity',
      'subtotal',
    )
    .where('order_id', orderId)
    .orderBy('created_at', 'asc');
}

async function loadTickets(
  executor: Knex | Knex.Transaction,
  orderId: string,
): Promise<TicketRow[]> {
  return executor('tickets as t')
    .join('ticket_types as tt', 'tt.id', 't.ticket_type_id')
    .select(
      't.id',
      't.code',
      't.qr_token',
      't.attendee_name',
      't.attendee_email',
      't.status',
      't.checked_in_at',
      'tt.name as ticket_type_name',
    )
    .where('t.order_id', orderId)
    .orderBy('t.created_at', 'asc');
}

async function releaseStock(executor: Knex.Transaction, orderId: string): Promise<void> {
  const items = await loadItems(executor, orderId);

  for (const item of items) {
    await executor('ticket_types')
      .where('id', item.ticket_type_id)
      .update({
        sold_count: executor.raw('GREATEST(sold_count - ?, 0)', [Number(item.quantity)]),
        updated_at: new Date(),
      });
  }

  await executor('tickets').where('order_id', orderId).update({
    status: 'void',
    updated_at: new Date(),
  });
}

async function expireIfNeeded(executor: Knex.Transaction, order: OrderRow): Promise<OrderRow> {
  if (order.status !== 'pending') {
    return order;
  }

  if (new Date(order.expires_at).getTime() > Date.now()) {
    return order;
  }

  await releaseStock(executor, order.id);
  await executor('orders').where('id', order.id).update({
    status: 'expired',
    updated_at: new Date(),
  });

  return { ...order, status: 'expired' };
}

async function expireStaleOrders(userId?: string): Promise<void> {
  const query = db('orders')
    .select('id')
    .where('status', 'pending')
    .where('expires_at', '<', new Date())
    .limit(50);

  if (userId) {
    query.where('user_id', userId);
  }

  const rows = (await query) as Array<{ id: string }>;

  for (const row of rows) {
    await db.transaction(async (trx) => {
      const order = await trx('orders').where('id', row.id).forUpdate().first<OrderRow>();
      if (order) {
        await expireIfNeeded(trx, order);
      }
    });
  }
}

async function buildOrderDetail(
  executor: Knex | Knex.Transaction,
  order: OrderListRow,
  options: { includeQrToken: boolean },
): Promise<OrderDetailDto> {
  const [items, tickets] = await Promise.all([
    loadItems(executor, order.id),
    loadTickets(executor, order.id),
  ]);

  return {
    ...mapOrderSummary(order),
    paymentReference: order.payment_reference,
    items: items.map((item) => ({
      id: item.id,
      ticketTypeId: item.ticket_type_id,
      ticketTypeName: item.ticket_type_name,
      unitPrice: Number(item.unit_price),
      quantity: Number(item.quantity),
      subtotal: Number(item.subtotal),
    })),
    tickets: tickets.map((ticket) => ({
      id: ticket.id,
      code: ticket.code,
      ...(options.includeQrToken ? { qrToken: ticket.qr_token } : {}),
      attendeeName: ticket.attendee_name,
      attendeeEmail: ticket.attendee_email,
      status: ticket.status,
      checkedInAt: toNullableIso(ticket.checked_in_at),
      ticketTypeName: ticket.ticket_type_name,
    })),
  };
}

export interface CreateOrderResult {
  orderId: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  serviceFee: number;
  total: number;
  expiresAt: Date;
}

export async function createOrder(
  userId: string,
  input: CreateOrderInput,
  meta: RequestMeta,
): Promise<CreateOrderResult> {
  const totalQuantity = input.items.reduce((sum, item) => sum + item.quantity, 0);
  if (totalQuantity > MAX_TICKETS_PER_ORDER) {
    throw new ValidationError(`Maksimal ${MAX_TICKETS_PER_ORDER} tiket per pesanan.`);
  }

  const uniqueTypeIds = new Set(input.items.map((item) => item.ticketTypeId));
  if (uniqueTypeIds.size !== input.items.length) {
    throw new ValidationError('Tipe tiket yang sama tidak boleh dikirim lebih dari sekali.');
  }

  const now = new Date();
  const event = await db('events')
    .select('id', 'slug', 'title', 'status', 'starts_at', 'ends_at', 'deleted_at')
    .where('id', input.eventId)
    .first<{
      id: string;
      slug: string;
      title: string;
      status: string;
      starts_at: Date;
      ends_at: Date;
      deleted_at: Date | null;
    }>();

  if (!event || event.deleted_at || event.status !== 'published') {
    throw new NotFoundError('Event tidak ditemukan atau belum dipublikasikan.');
  }
  if (new Date(event.starts_at).getTime() <= now.getTime()) {
    throw new ConflictError('Penjualan tiket untuk event ini sudah ditutup.');
  }

  const user = await db('users')
    .select('id', 'name', 'email', 'phone', 'status')
    .where('id', userId)
    .first<{ id: string; name: string; email: string; phone: string | null; status: string }>();

  if (!user || user.status === 'disabled') {
    throw new ForbiddenError('Akun tidak dapat membuat pesanan.');
  }

  const orderId = uuid();
  const orderNumber = generateOrderNumber(now);
  const expiresAt = new Date(now.getTime() + ORDER_TTL_MS);
  let subtotal = 0;
  let serviceFee = 0;

  await db.transaction(async (trx) => {
    const typeIds = input.items.map((item) => item.ticketTypeId);
    const types = (await trx('ticket_types')
      .select(
        'id',
        'event_id',
        'name',
        'price',
        'quota',
        'sold_count',
        'max_per_order',
        'sales_start',
        'sales_end',
        'status',
      )
      .whereIn('id', typeIds)
      .where('event_id', event.id)
      .orderBy('id', 'asc')
      .forUpdate()) as TicketTypeRow[];

    const typeMap = new Map(types.map((type) => [type.id, type]));

    const prepared = input.items.map((item) => {
      const type = typeMap.get(item.ticketTypeId);
      if (!type) {
        throw new ValidationError('Tipe tiket tidak ditemukan pada event ini.');
      }
      if (type.status !== 'active') {
        throw new ConflictError(`Tipe tiket ${type.name} sedang tidak dijual.`);
      }

      const salesStart = type.sales_start ? new Date(type.sales_start).getTime() : null;
      const salesEnd = type.sales_end ? new Date(type.sales_end).getTime() : null;
      if (salesStart && now.getTime() < salesStart) {
        throw new ConflictError(`Penjualan tiket ${type.name} belum dibuka.`);
      }
      if (salesEnd && now.getTime() > salesEnd) {
        throw new ConflictError(`Penjualan tiket ${type.name} sudah ditutup.`);
      }
      if (item.quantity > Number(type.max_per_order)) {
        throw new ConflictError(
          `Maksimal ${type.max_per_order} tiket ${type.name} per pesanan.`,
        );
      }

      const remaining = Number(type.quota) - Number(type.sold_count);
      if (remaining < item.quantity) {
        throw new ConflictError(
          `Kuota tiket ${type.name} tidak mencukupi. Tersisa ${Math.max(remaining, 0)} tiket.`,
        );
      }

      if (item.attendees && item.attendees.length !== item.quantity) {
        throw new ValidationError('Jumlah data peserta harus sama dengan jumlah tiket.');
      }

      const attendees =
        item.attendees ??
        Array.from({ length: item.quantity }, () => ({
          name: input.buyer?.name ?? user.name,
          email: input.buyer?.email ?? user.email,
        }));

      return { item, type, attendees };
    });

    subtotal = prepared.reduce(
      (sum, entry) => sum + Number(entry.type.price) * entry.item.quantity,
      0,
    );
    serviceFee = SERVICE_FEE_PER_TICKET * totalQuantity;

    await trx('orders').insert({
      id: orderId,
      order_number: orderNumber,
      user_id: userId,
      event_id: event.id,
      status: 'pending',
      subtotal,
      service_fee: serviceFee,
      total: subtotal + serviceFee,
      currency: 'IDR',
      payment_method: null,
      payment_reference: null,
      paid_at: null,
      expires_at: expiresAt,
      created_at: now,
      updated_at: now,
    });

    for (const entry of prepared) {
      const orderItemId = uuid();
      const { item, type, attendees } = entry;

      await trx('order_items').insert({
        id: orderItemId,
        order_id: orderId,
        ticket_type_id: type.id,
        ticket_type_name: type.name,
        unit_price: Number(type.price),
        quantity: item.quantity,
        subtotal: Number(type.price) * item.quantity,
        created_at: now,
      });

      await trx('tickets').insert(
        attendees.map((attendee) => ({
          id: uuid(),
          order_id: orderId,
          order_item_id: orderItemId,
          event_id: event.id,
          ticket_type_id: type.id,
          user_id: userId,
          code: generateReadableCode('TIX', 10),
          qr_token: generateOpaqueToken(32),
          attendee_name: attendee.name,
          attendee_email: attendee.email ?? null,
          status: 'reserved',
          created_at: now,
          updated_at: now,
        })),
      );

      await trx('ticket_types')
        .where('id', type.id)
        .update({
          sold_count: trx.raw('sold_count + ?', [item.quantity]),
          updated_at: now,
        });
    }
  });

  await recordAudit({
    actorUserId: userId,
    action: 'order.create',
    targetType: 'order',
    targetId: orderId,
    metadata: { orderNumber, eventId: event.id, totalQuantity },
    meta,
  });

  return {
    orderId,
    orderNumber,
    status: 'pending',
    subtotal,
    serviceFee,
    total: subtotal + serviceFee,
    expiresAt,
  };
}

export async function listMyOrders(
  userId: string,
  query: ListOrdersQuery,
): Promise<{ items: OrderSummaryDto[]; meta: PaginationMeta }> {
  await expireStaleOrders(userId);

  const build = () => {
    const base = orderBaseQuery().where('o.user_id', userId);
    if (query.status) {
      base.where('o.status', query.status);
    }
    return base;
  };

  const countRow = await build()
    .count({ total: 'o.id' })
    .first<{ total: string | number }>();
  const total = Number(countRow?.total ?? 0);

  const rows = (await build()
    .select(orderListColumns)
    .orderBy('o.created_at', 'desc')
    .limit(query.perPage)
    .offset((query.page - 1) * query.perPage)) as OrderListRow[];

  return {
    items: rows.map(mapOrderSummary),
    meta: buildMeta(query.page, query.perPage, total),
  };
}

export async function getMyOrder(userId: string, orderId: string): Promise<OrderDetailDto> {
  await expireStaleOrders(userId);

  const row = await orderBaseQuery()
    .select(orderListColumns)
    .where('o.id', orderId)
    .where('o.user_id', userId)
    .first<OrderListRow>();

  if (!row) {
    throw new NotFoundError('Pesanan tidak ditemukan.');
  }

  return buildOrderDetail(db, row, { includeQrToken: true });
}

export async function payOrder(
  userId: string,
  orderId: string,
  input: PayOrderInput,
  meta: RequestMeta,
): Promise<OrderDetailDto> {
  await db.transaction(async (trx) => {
    const order = await trx('orders')
      .where('id', orderId)
      .where('user_id', userId)
      .forUpdate()
      .first<OrderRow>();

    if (!order) {
      throw new NotFoundError('Pesanan tidak ditemukan.');
    }

    const current = await expireIfNeeded(trx, order);
    if (current.status === 'expired') {
      throw new ConflictError('Pesanan sudah kedaluwarsa. Silakan buat pesanan baru.');
    }
    if (current.status === 'paid') {
      throw new ConflictError('Pesanan ini sudah dibayar.');
    }
    if (current.status !== 'pending') {
      throw new ConflictError('Pesanan tidak dapat dibayar pada status ini.');
    }

    const now = new Date();
    const reference = generateReadableCode('PAY', 10);

    await trx('orders').where('id', orderId).update({
      status: 'paid',
      payment_method: input.method,
      payment_reference: reference,
      paid_at: now,
      updated_at: now,
    });

    await trx('tickets').where('order_id', orderId).where('status', 'reserved').update({
      status: 'valid',
      updated_at: now,
    });
  });

  await recordAudit({
    actorUserId: userId,
    action: 'order.pay',
    targetType: 'order',
    targetId: orderId,
    metadata: { method: input.method, simulated: true },
    meta,
  });

  return getMyOrder(userId, orderId);
}

export async function cancelOrder(
  userId: string,
  orderId: string,
  meta: RequestMeta,
): Promise<OrderDetailDto> {
  await db.transaction(async (trx) => {
    const order = await trx('orders')
      .where('id', orderId)
      .where('user_id', userId)
      .forUpdate()
      .first<OrderRow>();

    if (!order) {
      throw new NotFoundError('Pesanan tidak ditemukan.');
    }

    const current = await expireIfNeeded(trx, order);
    if (current.status !== 'pending') {
      throw new ConflictError('Hanya pesanan yang belum dibayar yang dapat dibatalkan.');
    }

    await releaseStock(trx, orderId);
    await trx('orders').where('id', orderId).update({
      status: 'cancelled',
      updated_at: new Date(),
    });
  });

  await recordAudit({
    actorUserId: userId,
    action: 'order.cancel',
    targetType: 'order',
    targetId: orderId,
    meta,
  });

  return getMyOrder(userId, orderId);
}

export async function getOrderForOrganizer(
  orderId: string,
  organizerIds: string[],
): Promise<OrderDetailDto> {
  if (organizerIds.length === 0) {
    throw new ForbiddenError('Akun tidak terhubung ke organizer mana pun.');
  }

  const row = await orderBaseQuery()
    .select(orderListColumns)
    .where('o.id', orderId)
    .whereIn('e.organizer_id', organizerIds)
    .first<OrderListRow>();

  if (!row) {
    throw new NotFoundError('Pesanan tidak ditemukan.');
  }

  return buildOrderDetail(db, row, { includeQrToken: false });
}

export async function listOrganizerOrders(
  organizerIds: string[],
  query: ListOrdersQuery & { eventId?: string; q?: string },
): Promise<{ items: OrderSummaryDto[]; meta: PaginationMeta }> {
  if (organizerIds.length === 0) {
    throw new ForbiddenError('Akun tidak terhubung ke organizer mana pun.');
  }

  await expireStaleOrders();

  const build = () => {
    const base = orderBaseQuery().whereIn('e.organizer_id', organizerIds);
    if (query.status) {
      base.where('o.status', query.status);
    }
    if (query.eventId) {
      base.where('o.event_id', query.eventId);
    }
    if (query.q) {
      const like = `%${query.q}%`;
      base.where((builder) => {
        builder
          .where('o.order_number', 'like', like)
          .orWhere('u.name', 'like', like)
          .orWhere('u.email', 'like', like);
      });
    }
    return base;
  };

  const countRow = await build().count({ total: 'o.id' }).first<{ total: string | number }>();
  const total = Number(countRow?.total ?? 0);

  const rows = (await build()
    .select(orderListColumns)
    .orderBy('o.created_at', 'desc')
    .limit(query.perPage)
    .offset((query.page - 1) * query.perPage)) as OrderListRow[];

  return {
    items: rows.map(mapOrderSummary),
    meta: buildMeta(query.page, query.perPage, total),
  };
}

export async function listMyTickets(
  userId: string,
  query: ListTicketsQuery,
): Promise<{ items: TicketDto[]; meta: PaginationMeta }> {
  const build = () => {
    const base = db('tickets as t')
      .join('orders as o', 'o.id', 't.order_id')
      .join('ticket_types as tt', 'tt.id', 't.ticket_type_id')
      .join('events as e', 'e.id', 't.event_id')
      .where('t.user_id', userId)
      .where('o.status', 'paid');

    if (query.status) {
      base.where('t.status', query.status);
    } else {
      base.whereIn('t.status', ['valid', 'checked_in']);
    }

    return base;
  };

  const countRow = await build().count({ total: 't.id' }).first<{ total: string | number }>();
  const total = Number(countRow?.total ?? 0);

  const rows = (await build()
    .select(
      't.*',
      'tt.name as ticket_type_name',
      'o.order_number',
      'e.id as event_id',
      'e.slug as event_slug',
      'e.title as event_title',
      'e.banner_url as event_banner_url',
      'e.city as event_city',
      'e.venue_name as event_venue_name',
      'e.starts_at as event_starts_at',
      'e.ends_at as event_ends_at',
      'e.timezone as event_timezone',
    )
    .orderBy('e.starts_at', 'asc')
    .limit(query.perPage)
    .offset((query.page - 1) * query.perPage)) as Array<
    TicketRow & {
      order_number: string;
      event_id: string;
      event_slug: string;
      event_title: string;
      event_banner_url: string | null;
      event_city: string | null;
      event_venue_name: string | null;
      event_starts_at: Date;
      event_ends_at: Date;
      event_timezone: string;
    }
  >;

  return {
    items: rows.map((row) => ({
      id: row.id,
      code: row.code,
      qrToken: row.qr_token,
      attendeeName: row.attendee_name,
      attendeeEmail: row.attendee_email,
      status: row.status,
      checkedInAt: toNullableIso(row.checked_in_at),
      ticketTypeName: row.ticket_type_name,
      orderNumber: row.order_number,
      event: {
        id: row.event_id,
        slug: row.event_slug,
        title: row.event_title,
        bannerUrl: row.event_banner_url,
        city: row.event_city,
        venueName: row.event_venue_name,
        startsAt: toIso(row.event_starts_at),
        endsAt: toIso(row.event_ends_at),
        timezone: row.event_timezone,
      },
    })),
    meta: buildMeta(query.page, query.perPage, total),
  };
}

export async function getMyTicket(userId: string, code: string): Promise<TicketDto> {
  const row = await db('tickets as t')
    .join('orders as o', 'o.id', 't.order_id')
    .join('ticket_types as tt', 'tt.id', 't.ticket_type_id')
    .join('events as e', 'e.id', 't.event_id')
    .select(
      't.*',
      'tt.name as ticket_type_name',
      'o.order_number',
      'e.id as event_id',
      'e.slug as event_slug',
      'e.title as event_title',
      'e.banner_url as event_banner_url',
      'e.city as event_city',
      'e.venue_name as event_venue_name',
      'e.starts_at as event_starts_at',
      'e.ends_at as event_ends_at',
      'e.timezone as event_timezone',
    )
    .where('t.code', code)
    .where('t.user_id', userId)
    .where('o.status', 'paid')
    .first();

  if (!row) {
    throw new NotFoundError('Tiket tidak ditemukan.');
  }

  return {
    id: row.id,
    code: row.code,
    qrToken: row.qr_token,
    attendeeName: row.attendee_name,
    attendeeEmail: row.attendee_email,
    status: row.status,
    checkedInAt: toNullableIso(row.checked_in_at),
    ticketTypeName: row.ticket_type_name,
    orderNumber: row.order_number,
    event: {
      id: row.event_id,
      slug: row.event_slug,
      title: row.event_title,
      bannerUrl: row.event_banner_url,
      city: row.event_city,
      venueName: row.event_venue_name,
      startsAt: toIso(row.event_starts_at),
      endsAt: toIso(row.event_ends_at),
      timezone: row.event_timezone,
    },
  };
}
