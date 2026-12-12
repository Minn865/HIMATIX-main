export interface EventCategory {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

export interface EventOrganizer {
  id: string;
  name: string;
  slug: string;
}

export interface EventSummary {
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
  category: EventCategory;
  organizer: EventOrganizer;
}

export interface TicketType {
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

export interface EventDetail extends EventSummary {
  description: string | null;
  ticketTypes: TicketType[];
}

export interface EventListParams {
  page?: number;
  perPage?: number;
  q?: string;
  category?: string;
  city?: string;
  sort?: 'soonest' | 'latest';
  featured?: boolean;
}

export interface AdminOverview {
  users: number;
  organizers: number;
  events: number;
  publishedEvents: number;
  pendingOrganizers: number;
  paidOrders: number;
  pendingOrders: number;
  revenue: number;
  ticketsSold: number;
}
