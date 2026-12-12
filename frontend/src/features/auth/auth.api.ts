import { api } from '@/lib/api';
import type { AuthSession, AuthUser } from '@/types/auth';

export interface AuthContextPayload {
  user: AuthUser;
  roles: AuthSession['roles'];
  permissions: string[];
  organizerIds: string[];
}

export const authApi = {
  login: (input: { email: string; password: string }) =>
    api.post<AuthSession>('/auth/login', input, { skipAuth: true }),

  register: (input: { name: string; email: string; password: string; phone?: string }) =>
    api.post<AuthSession>('/auth/register', input, { skipAuth: true }),

  refresh: () => api.post<AuthSession>('/auth/refresh', undefined, { skipAuth: true }),

  logout: () => api.post<void>('/auth/logout', undefined, { skipAuth: true }),

  me: () => api.get<AuthContextPayload>('/auth/me'),

  updateProfile: (input: { name?: string; phone?: string | null }) =>
    api.patch<AuthContextPayload>('/users/me', input),
};
