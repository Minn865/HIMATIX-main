import { api } from '@/lib/api';
import type { CheckinSummary, CheckinTicket } from '@/types/ticketing';
import type { OrganizerEvent } from '@/types/ticketing';

export function fetchCheckinEvents(): Promise<OrganizerEvent[]> {
  return api.get<OrganizerEvent[]>('/checkin/events');
}

export function fetchCheckinSummary(eventId?: string): Promise<CheckinSummary> {
  return api.get<CheckinSummary>('/checkin/summary', { eventId });
}

export function fetchCheckinRecent(eventId?: string): Promise<CheckinTicket[]> {
  return api.get<CheckinTicket[]>('/checkin/recent', { eventId, limit: 20 });
}

export function validateTicket(token: string): Promise<CheckinTicket> {
  return api.post<CheckinTicket>('/checkin/validate', { token });
}
