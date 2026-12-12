import type { Request } from 'express';

export interface RoleAssignment {
  key: string;
  organizerId: string | null;
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  status: string;
  createdAt: string;
}

export interface AuthContext {
  user: AuthenticatedUser;
  roles: RoleAssignment[];
  permissions: string[];
  organizerIds: string[];
}

export interface RequestMeta {
  ipAddress: string | null;
  userAgent: string | null;
}

export function getRequestMeta(req: Request): RequestMeta {
  return {
    ipAddress: req.ip ?? null,
    userAgent: req.get('user-agent')?.slice(0, 255) ?? null,
  };
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: AuthContext;
      validated?: unknown;
    }
  }
}
