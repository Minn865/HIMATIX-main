import { api } from '@/lib/api';
import type { ApiSuccess } from '@/types/api';
import type { EventCategory } from '@/types/event';
import type {
  OrderDetail,
  OrderStatus,
  OrderSummary,
  OrganizerEvent,
  OrganizerOverview,
  OrganizerTicketType,
} from '@/types/ticketing';

export function fetchOrganizerOverview(): Promise<OrganizerOverview> {
  return api.get<OrganizerOverview>('/organizer/overview');
}

export function fetchOrganizerEvents(params: {
  page?: number;
  status?: string;
  q?: string;
}): Promise<{ items: OrganizerEvent[]; meta: ApiSuccess<OrganizerEvent[]>['meta'] }> {
  return api
    .getWithMeta<OrganizerEvent[]>('/organizer/events', {
      page: params.page,
      perPage: 20,
      status: params.status || undefined,
      q: params.q || undefined,
    })
    .then((response) => ({ items: response.data, meta: response.meta }));
}

export function fetchOrganizerEvent(eventId: string): Promise<OrganizerEvent> {
  return api.get<OrganizerEvent>(`/organizer/events/${eventId}`);
}

export interface OrganizerEventInput {
  organizerId: string;
  categoryId: string;
  title: string;
  summary?: string | null;
  description?: string | null;
  bannerUrl?: string | null;
  venueName?: string | null;
  venueAddress?: string | null;
  city?: string | null;
  startsAt: string;
  endsAt: string;
  timezone?: string;
  status?: 'draft' | 'published' | 'cancelled';
}

export function createOrganizerEvent(input: OrganizerEventInput): Promise<OrganizerEvent> {
  return api.post<OrganizerEvent>('/organizer/events', input);
}

export function updateOrganizerEvent(
  eventId: string,
  input: Partial<OrganizerEventInput>,
): Promise<OrganizerEvent> {
  return api.patch<OrganizerEvent>(`/organizer/events/${eventId}`, input);
}

export function deleteOrganizerEvent(eventId: string): Promise<void> {
  return api.delete<void>(`/organizer/events/${eventId}`);
}

export function fetchOrganizerTicketTypes(eventId: string): Promise<OrganizerTicketType[]> {
  return api.get<OrganizerTicketType[]>(`/organizer/events/${eventId}/ticket-types`);
}

export interface TicketTypeInput {
  name: string;
  description?: string | null;
  price: number;
  quota: number;
  maxPerOrder?: number;
  salesStart?: string | null;
  salesEnd?: string | null;
  status?: 'active' | 'inactive';
  sortOrder?: number;
}

export function createTicketType(
  eventId: string,
  input: TicketTypeInput,
): Promise<OrganizerTicketType> {
  return api.post<OrganizerTicketType>(`/organizer/events/${eventId}/ticket-types`, input);
}

export function updateTicketType(
  eventId: string,
  ticketTypeId: string,
  input: Partial<TicketTypeInput>,
): Promise<OrganizerTicketType> {
  return api.patch<OrganizerTicketType>(
    `/organizer/events/${eventId}/ticket-types/${ticketTypeId}`,
    input,
  );
}

export function deleteTicketType(eventId: string, ticketTypeId: string): Promise<void> {
  return api.delete<void>(`/organizer/events/${eventId}/ticket-types/${ticketTypeId}`);
}

export function fetchOrganizerOrders(params: {
  page?: number;
  status?: OrderStatus;
  eventId?: string;
  q?: string;
}): Promise<{ items: OrderSummary[]; meta: ApiSuccess<OrderSummary[]>['meta'] }> {
  return api
    .getWithMeta<OrderSummary[]>('/organizer/orders', {
      page: params.page,
      perPage: 20,
      status: params.status,
      eventId: params.eventId,
      q: params.q || undefined,
    })
    .then((response) => ({ items: response.data, meta: response.meta }));
}

export function fetchOrganizerOrder(orderId: string): Promise<OrderDetail> {
  return api.get<OrderDetail>(`/organizer/orders/${orderId}`);
}

export type { EventCategory };
