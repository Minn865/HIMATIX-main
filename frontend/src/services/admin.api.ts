import { api } from '@/lib/api';
import type { ApiSuccess } from '@/types/api';
import type { AdminOrganizer, AdminUser } from '@/types/ticketing';

export function fetchAdminUsers(params: {
  page?: number;
  q?: string;
  status?: string;
}): Promise<{ items: AdminUser[]; meta: ApiSuccess<AdminUser[]>['meta'] }> {
  return api
    .getWithMeta<AdminUser[]>('/admin/users', {
      page: params.page,
      perPage: 20,
      q: params.q || undefined,
      status: params.status || undefined,
    })
    .then((response) => ({ items: response.data, meta: response.meta }));
}

export function updateUserStatus(userId: string, status: 'active' | 'disabled'): Promise<AdminUser> {
  return api.patch<AdminUser>(`/admin/users/${userId}/status`, { status });
}

export function fetchAdminOrganizers(): Promise<AdminOrganizer[]> {
  return api.get<AdminOrganizer[]>('/admin/organizers');
}

export function updateOrganizerStatus(
  organizerId: string,
  status: 'pending' | 'verified' | 'rejected',
): Promise<AdminOrganizer> {
  return api.patch<AdminOrganizer>(`/admin/organizers/${organizerId}/status`, { status });
}
