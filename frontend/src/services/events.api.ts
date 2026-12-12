import { api } from '@/lib/api';
import type { ApiSuccess } from '@/types/api';
import type {
  AdminOverview,
  EventCategory,
  EventDetail,
  EventListParams,
  EventSummary,
} from '@/types/event';

export async function fetchEvents(params: EventListParams): Promise<{
  items: EventSummary[];
  meta: ApiSuccess<EventSummary[]>['meta'];
}> {
  const response = await api.getWithMeta<EventSummary[]>('/events', {
    page: params.page,
    perPage: params.perPage,
    q: params.q,
    category: params.category,
    city: params.city,
    sort: params.sort,
    featured: params.featured === undefined ? undefined : String(params.featured),
  });

  return {
    items: response.data,
    meta: response.meta,
  };
}

export function fetchEventDetail(slug: string): Promise<EventDetail> {
  return api.get<EventDetail>(`/events/${encodeURIComponent(slug)}`);
}

export async function fetchCategories(): Promise<EventCategory[]> {
  return api.get<EventCategory[]>('/event-categories');
}

export function fetchAdminOverview(): Promise<AdminOverview> {
  return api.get<AdminOverview>('/admin/overview');
}
