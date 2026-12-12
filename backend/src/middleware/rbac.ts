import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';

export function authorize(...requiredPermissions: string[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      next(new UnauthorizedError('Anda perlu masuk terlebih dahulu.'));
      return;
    }

    const granted = new Set(req.auth.permissions);
    const missing = requiredPermissions.filter((permission) => !granted.has(permission));

    if (missing.length > 0) {
      next(new ForbiddenError('Anda tidak memiliki izin untuk tindakan ini.'));
      return;
    }

    next();
  };
}

export function requireRole(...roleKeys: string[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      next(new UnauthorizedError('Anda perlu masuk terlebih dahulu.'));
      return;
    }

    const hasRole = req.auth.roles.some((role) => roleKeys.includes(role.key));
    if (!hasRole) {
      next(new ForbiddenError('Peran akun Anda tidak diizinkan untuk tindakan ini.'));
      return;
    }

    next();
  };
}
