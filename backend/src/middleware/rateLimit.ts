import rateLimit, { type Options } from 'express-rate-limit';

function jsonHandler(message: string): Options['handler'] {
  return (_req, res) => {
    res.status(429).json({
      success: false,
      error: { code: 'RATE_LIMITED', message },
    });
  };
}

const baseOptions = {
  standardHeaders: 'draft-7' as const,
  legacyHeaders: false,
};

export const loginLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => {
    const email = String((req.body as { email?: string } | undefined)?.email ?? '').toLowerCase();
    return `${req.ip}:${email}`;
  },
  handler: jsonHandler('Terlalu banyak percobaan masuk. Coba lagi dalam beberapa menit.'),
});

export const registerLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 60 * 1000,
  limit: 10,
  handler: jsonHandler('Terlalu banyak pendaftaran dari jaringan ini. Coba lagi nanti.'),
});

export const refreshLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000,
  limit: 120,
  handler: jsonHandler('Terlalu banyak permintaan sesi. Coba lagi nanti.'),
});

export const publicReadLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 1000,
  limit: 300,
  handler: jsonHandler('Terlalu banyak permintaan. Mohon tunggu sebentar.'),
});

export const orderWriteLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 1000,
  limit: 30,
  handler: jsonHandler('Terlalu banyak permintaan pesanan. Coba lagi sebentar lagi.'),
});

export const checkinLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 1000,
  limit: 90,
  handler: jsonHandler('Terlalu banyak pemindaian. Mohon tunggu sebentar.'),
});
