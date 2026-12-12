import { db } from '../../database/knex';
import { buildMeta } from '../../utils/http';
import type { PaginationMeta } from '../../utils/http';
import type { ListEventsQuery } from './events.schema';

interface EventRow {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  banner_url: string | null;
  city: string | null;
  venue_name: string | null;
  venue_address: string | null;
  starts_at: Date;
  ends_at: Date;
  timezone: string;
  is_featured: number | boolean;
  category_id: string;
  category_name: string;
  category_slug: string;
  organizer_id: string;
  organizer_name: string;
  organizer_slug: string;
}

export interface EventDto {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  bannerUrl: string | null;
  city: string | null;
  venueName: string | null;
  venueAddress: string | null;
  startsAt: string;
  endsAt: string;
  timezone: string;
  isFeatured: boolean;
  minPrice: number | null;
  category: { id: string; name: string; slug: string };
  organizer: { id: string; name: string; slug: string };
}

export interface TicketTypeDto {
  id: string;
  name: string;
  description: string | null;
  price: number;
  quota: number;
  remaining: number;
  maxPerOrder: number;
  salesStart: string | null;
  salesEnd: string | null;
  status: string;
  isOnSale: boolean;
}

export interface EventDetailDto extends EventDto {
  description: string | null;
  ticketTypes: TicketTypeDto[];
}

const LIST_COLUMNS = [
  'e.id',
  'e.slug',
  'e.title',
  'e.summary',
  'e.banner_url',
  'e.city',
  'e.venue_name',
  'e.venue_address',
  'e.starts_at',
  'e.ends_at',
  'e.timezone',
  'e.is_featured',
  'c.id as category_id',
  'c.name as category_name',
  'c.slug as category_slug',
  'o.id as organizer_id',
  'o.name as organizer_name',
  'o.slug as organizer_slug',
];

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapEvent(row: EventRow, minPrice: number | null = null): EventDto {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    bannerUrl: row.banner_url,
    city: row.city,
    venueName: row.venue_name,
    venueAddress: row.venue_address,
    startsAt: toIso(row.starts_at),
    endsAt: toIso(row.ends_at),
    timezone: row.timezone,
    isFeatured: Boolean(row.is_featured),
    minPrice,
    category: { id: row.category_id, name: row.category_name, slug: row.category_slug },
    organizer: { id: row.organizer_id, name: row.organizer_name, slug: row.organizer_slug },
  };
}

function toNullableIso(value: Date | string | null): string | null {
  if (!value) {
    return null;
  }
  return toIso(value);
}

function mapTicketType(row: {
  id: string;
  name: string;
  description: string | null;
  price: number | string;
  quota: number | string;
  sold_count: number | string;
  max_per_order: number | string;
  sales_start: Date | string | null;
  sales_end: Date | string | null;
  status: string;
}): TicketTypeDto {
  const now = Date.now();
  const price = Number(row.price);
  const quota = Number(row.quota);
  const remaining = Math.max(0, quota - Number(row.sold_count));
  const salesStart = toNullableIso(row.sales_start);
  const salesEnd = toNullableIso(row.sales_end);
  const withinWindow =
    (!salesStart || new Date(salesStart).getTime() <= now) &&
    (!salesEnd || new Date(salesEnd).getTime() >= now);

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price,
    quota,
    remaining,
    maxPerOrder: Number(row.max_per_order),
    salesStart,
    salesEnd,
    status: row.status,
    isOnSale: row.status === 'active' && remaining > 0 && withinWindow,
  };
}

function baseQuery() {
  return db('events as e')
    .join('event_categories as c', 'c.id', 'e.category_id')
    .join('organizers as o', 'o.id', 'e.organizer_id')
    .where('e.status', 'published')
    .whereNull('e.deleted_at');
}

export async function listEvents(
  query: ListEventsQuery,
): Promise<{ items: EventDto[]; meta: PaginationMeta }> {
  const build = () => {
    const q = baseQuery();

    if (query.q) {
      const like = `%${query.q}%`;
      q.where((builder) => {
        builder
          .where('e.title', 'like', like)
          .orWhere('e.summary', 'like', like)
          .orWhere('e.city', 'like', like);
      });
    }

    if (query.category) {
      q.where('c.slug', query.category);
    }

    if (query.city) {
      q.where('e.city', query.city);
    }

    if (query.featured) {
      q.where('e.is_featured', query.featured === 'true' ? 1 : 0);
    }

    return q;
  };

  const countRow = await build().count({ total: 'e.id' }).first<{ total: string | number }>();
  const total = Number(countRow?.total ?? 0);

  const rows = (await build()
    .select(LIST_COLUMNS)
    .orderBy('e.starts_at', query.sort === 'latest' ? 'desc' : 'asc')
    .limit(query.perPage)
    .offset((query.page - 1) * query.perPage)) as EventRow[];

  const eventIds = rows.map((row) => row.id);
  const priceRows =
    eventIds.length > 0
      ? await db('ticket_types')
          .select('event_id')
          .min({ min_price: 'price' })
          .whereIn('event_id', eventIds)
          .where('status', 'active')
          .groupBy('event_id')
      : [];
  const minPrices = new Map(
    (priceRows as Array<{ event_id: string; min_price: number | string }>).map((row) => [
      row.event_id,
      Number(row.min_price),
    ]),
  );

  return {
    items: rows.map((row) => mapEvent(row, minPrices.get(row.id) ?? null)),
    meta: buildMeta(query.page, query.perPage, total),
  };
}

export async function getEventBySlug(slug: string): Promise<EventDetailDto | null> {
  const row = await baseQuery()
    .select([...LIST_COLUMNS, 'e.description'])
    .where('e.slug', slug)
    .first<(EventRow & { description: string | null })>();

  if (!row) {
    return null;
  }

  const ticketRows = await db('ticket_types')
    .select(
      'id',
      'name',
      'description',
      'price',
      'quota',
      'sold_count',
      'max_per_order',
      'sales_start',
      'sales_end',
      'status',
    )
    .where('event_id', row.id)
    .where('status', 'active')
    .orderBy('sort_order', 'asc')
    .orderBy('price', 'asc');

  const ticketTypes = ticketRows.map(mapTicketType);
  const minPrice = ticketTypes.length > 0 ? Math.min(...ticketTypes.map((ticket) => ticket.price)) : null;

  return { ...mapEvent(row, minPrice), description: row.description, ticketTypes };
}

export async function listCategories(): Promise<
  Array<{ id: string; name: string; slug: string; icon: string | null }>
> {
  const rows = await db('event_categories')
    .select('id', 'name', 'slug', 'icon')
    .orderBy('sort_order', 'asc')
    .orderBy('name', 'asc');

  return rows as Array<{ id: string; name: string; slug: string; icon: string | null }>;
}
