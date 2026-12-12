import { UnauthorizedError } from '../utils/errors';
import { verifyAccessToken } from '../utils/tokens';
import { loadAuthContext } from '../modules/auth/auth.repository';
import { asyncHandler } from '../utils/asyncHandler';

export const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.get('authorization') ?? '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new UnauthorizedError('Token akses tidak ditemukan. Silakan masuk kembali.');
  }

  const payload = verifyAccessToken(token);
  const context = await loadAuthContext(payload.sub);

  if (!context || context.user.status !== 'active') {
    throw new UnauthorizedError('Akun tidak dapat digunakan.');
  }

  req.auth = context;
  next();
});
