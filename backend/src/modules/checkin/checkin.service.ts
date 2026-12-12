import { db } from '../../database/knex';
import type { RequestMeta } from '../../types/auth';
import { ConflictError, ForbiddenError, NotFoundError } from '../../utils/errors';
import { recordAudit } from '../../utils/audit';

interface CheckinTicketRow {
  id: string;
  code: string;
  attendee_name: string;
  attendee_email: string | null;
  status: string;
  checked_in_at: Date | null;
  ticket_type_name: string;
  event_id: string;
  event_slug: string;
  event_title: string;
  event_starts_at: Date;
  event_ends_at: Date;
  event_city: string | null;
  event_venue_name: string | null;
  organizer_id: string;
  order_number: string;
}

export interface CheckinTicketDto {
  ticketId: string;
  code: string;
  attendeeName: string;
  attendeeEmail: string | null;
  ticketTypeName: string;
  status: string;
  checkedInAt: string | null;
  orderNumber: string;
  event: {
    id: string;
    slug: string;
    title: string;
    startsAt: string;
    endsAt: string;
    city: string | null;
    venueName: string | null;
  };
}

export interface CheckinSummaryDto {
  eventId: string | null;
  issued: number;
  checkedIn: number;
  remaining: number;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function scopeGuard(organizerIds: string[]): void {
  if (organizerIds.length === 0) {
    throw new ForbiddenError('Akun tidak terhubung ke organizer mana pun.');
  }
}

function mapTicket(row: CheckinTicketRow): CheckinTicketDto {
  return {
    ticketId: row.id,
    code: row.code,
    attendeeName: row.attendee_name,
    attendeeEmail: row.attendee_email,
    ticketTypeName: row.ticket_type_name,
    status: row.status,
    checkedInAt: row.checked_in_at ? toIso(row.checked_in_at) : null,
    orderNumber: row.order_number,
    event: {
      id: row.event_id,
      slug: row.event_slug,
      title: row.event_title,
      startsAt: toIso(row.event_starts_at),
      endsAt: toIso(row.event_ends_at),
      city: row.event_city,
      venueName: row.event_venue_name,
    },
  };
}

async function assertEventScope(eventId: string, organizerIds: string[]): Promise<void> {
  const event = await db('events')
    .select('id', 'organizer_id')
    .where('id', eventId)
    .whereNull('deleted_at')
    .first<{ id: string; organizer_id: string }>();

  if (!event) {
    throw new NotFoundError('Event tidak ditemukan.');
  }
  if (!organizerIds.includes(event.organizer_id)) {
    throw new ForbiddenError('Event ini bukan milik organizer kamu.');
  }
}

export async function getSummary(
  organizerIds: string[],
  eventId?: string,
): Promise<CheckinSummaryDto> {
  scopeGuard(organizerIds);
  if (eventId) {
    await assertEventScope(eventId, organizerIds);
  }

  const build = () => {
    const base = db('tickets as t')
      .join('events as e', 'e.id', 't.event_id')
      .whereIn('e.organizer_id', organizerIds)
      .whereIn('t.status', ['valid', 'checked_in']);
    if (eventId) {
      base.where('t.event_id', eventId);
    }
    return base;
  };

  const stats = await build()
    .select(
      db.raw('count(*) as issued'),
      db.raw("sum(case when t.status = 'checked_in' then 1 else 0 end) as checked_in"),
    )
    .first<{ issued: string | number; checked_in: string | number }>();

  const issued = Number(stats?.issued ?? 0);
  const checkedIn = Number(stats?.checked_in ?? 0);

  return {
    eventId: eventId ?? null,
    issued,
    checkedIn,
    remaining: Math.max(0, issued - checkedIn),
  };
}

export async function validateTicket(
  organizerIds: string[],
  token: string,
  actorUserId: string,
  meta: RequestMeta,
): Promise<CheckinTicketDto> {
  scopeGuard(organizerIds);

  const row = (await db('tickets as t')
    .join('ticket_types as tt', 'tt.id', 't.ticket_type_id')
    .join('events as e', 'e.id', 't.event_id')
    .join('orders as o', 'o.id', 't.order_id')
    .select(
      't.id',
      't.code',
      't.attendee_name',
      't.attendee_email',
      't.status',
      't.checked_in_at',
      'tt.name as ticket_type_name',
      'e.id as event_id',
      'e.slug as event_slug',
      'e.title as event_title',
      'e.starts_at as event_starts_at',
      'e.ends_at as event_ends_at',
      'e.city as event_city',
      'e.venue_name as event_venue_name',
      'e.organizer_id',
      'o.order_number',
    )
    .where((builder) => {
      builder.where('t.qr_token', token).orWhere('t.code', token);
    })
    .first()) as CheckinTicketRow | undefined;

  if (!row) {
    throw new NotFoundError('Tiket tidak ditemukan. Periksa kembali kode tiket.');
  }
  if (!organizerIds.includes(row.organizer_id)) {
    throw new ForbiddenError('Tiket ini bukan milik event organizer kamu.');
  }
  if (row.status === 'checked_in') {
    throw new ConflictError(
      `Tiket sudah check-in pada ${row.checked_in_at ? toIso(row.checked_in_at) : 'waktu sebelumnya'}.`,
    );
  }
  if (row.status !== 'valid') {
    throw new ConflictError('Tiket belum aktif atau sudah tidak berlaku.');
  }

  const now = new Date();
  await db.transaction(async (trx) => {
    const locked = await trx('tickets').where('id', row.id).forUpdate().first<{
      status: string;
    }>();

    if (!locked || locked.status !== 'valid') {
      throw new ConflictError('Tiket tidak dapat di-check-in pada status ini.');
    }

    await trx('tickets').where('id', row.id).update({
      status: 'checked_in',
      checked_in_at: now,
      checked_in_by: actorUserId,
      updated_at: now,
    });
  });

  await recordAudit({
    actorUserId,
    action: 'ticket.checkin',
    targetType: 'ticket',
    targetId: row.id,
    metadata: { eventId: row.event_id, orderNumber: row.order_number },
    meta,
  });

  return mapTicket({ ...row, status: 'checked_in', checked_in_at: now });
}

export async function recentCheckins(
  organizerIds: string[],
  eventId?: string,
  limit = 10,
): Promise<CheckinTicketDto[]> {
  scopeGuard(organizerIds);
  if (eventId) {
    await assertEventScope(eventId, organizerIds);
  }

  const build = () => {
    const base = db('tickets as t')
      .join('ticket_types as tt', 'tt.id', 't.ticket_type_id')
      .join('events as e', 'e.id', 't.event_id')
      .join('orders as o', 'o.id', 't.order_id')
      .whereIn('e.organizer_id', organizerIds)
      .where('t.status', 'checked_in');
    if (eventId) {
      base.where('t.event_id', eventId);
    }
    return base;
  };

  const rows = (await build()
    .select(
      't.id',
      't.code',
      't.attendee_name',
      't.attendee_email',
      't.status',
      't.checked_in_at',
      'tt.name as ticket_type_name',
      'e.id as event_id',
      'e.slug as event_slug',
      'e.title as event_title',
      'e.starts_at as event_starts_at',
      'e.ends_at as event_ends_at',
      'e.city as event_city',
      'e.venue_name as event_venue_name',
      'e.organizer_id',
      'o.order_number',
    )
    .orderBy('t.checked_in_at', 'desc')
    .limit(limit)) as CheckinTicketRow[];

  return rows.map(mapTicket);
}

export async function listCheckinEvents(organizerIds: string[]): Promise<
  Array<{ id: string; title: string; startsAt: string; city: string | null }>
> {
  scopeGuard(organizerIds);

  const rows = (await db('events')
    .select('id', 'title', 'starts_at', 'city')
    .whereIn('organizer_id', organizerIds)
    .whereNull('deleted_at')
    .orderBy('starts_at', 'desc')) as Array<{
    id: string;
    title: string;
    starts_at: Date;
    city: string | null;
  }>;

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    startsAt: toIso(row.starts_at),
    city: row.city,
  }));
}
