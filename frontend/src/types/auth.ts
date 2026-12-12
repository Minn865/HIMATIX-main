export interface RoleAssignment {
  key: string;
  organizerId: string | null;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  status: string;
  createdAt: string;
}

export interface AuthSession {
  user: AuthUser;
  roles: RoleAssignment[];
  permissions: string[];
  organizerIds: string[];
  accessToken: string;
}

export type AuthStatus = 'loading' | 'authenticated' | 'guest';

export interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  roles: RoleAssignment[];
  permissions: string[];
  organizerIds: string[];
  login: (input: { email: string; password: string }) => Promise<AuthSession>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<AuthSession>;
  logout: () => Promise<void>;
  updateProfile: (input: { name?: string; phone?: string | null }) => Promise<AuthUser>;
  hasRole: (...keys: string[]) => boolean;
  hasPermission: (permission: string) => boolean;
  dashboardPath: string;
}
