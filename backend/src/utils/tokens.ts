import jwt, { type JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env';
import { UnauthorizedError } from './errors';

const ISSUER = 'himatix';
const AUDIENCE = 'himatix-web';

export interface AccessTokenPayload extends JwtPayload {
  sub: string;
  typ: 'access';
}

export function signAccessToken(userId: string): string {
  return jwt.sign({ sub: userId, typ: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.ACCESS_TOKEN_TTL as jwt.SignOptions['expiresIn'],
    issuer: ISSUER,
    audience: AUDIENCE,
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      issuer: ISSUER,
      audience: AUDIENCE,
    });

    if (typeof payload === 'string' || payload.typ !== 'access' || typeof payload.sub !== 'string') {
      throw new UnauthorizedError('Token tidak valid.');
    }

    return payload as AccessTokenPayload;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError('Sesi Anda tidak valid atau sudah berakhir.');
  }
}
