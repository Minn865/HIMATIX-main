import type { CookieOptions, Request, Response } from 'express';
import { env } from '../../config/env';
import { getRequestMeta } from '../../types/auth';
import { sendCreated, sendNoContent, sendOk } from '../../utils/http';
import * as authService from './auth.service';
import type { LoginInput, RegisterInput } from './auth.schema';

export const REFRESH_COOKIE = 'himatix_rt';

function refreshCookieOptions(expiresAt?: Date): CookieOptions {
  const options: CookieOptions = {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/api/v1/auth',
  };
  if (expiresAt) {
    options.expires = expiresAt;
  }
  return options;
}

function setRefreshCookie(res: Response, token: string, expiresAt: Date): void {
  res.cookie(REFRESH_COOKIE, token, refreshCookieOptions(expiresAt));
}

function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE, refreshCookieOptions());
}

function sessionPayload(session: authService.AuthSession) {
  const { user, roles, permissions, accessToken } = session;
  return { user, roles, permissions, accessToken };
}

export async function register(req: Request, res: Response): Promise<void> {
  const input = req.validated as RegisterInput;
  const session = await authService.register(input, getRequestMeta(req));
  setRefreshCookie(res, session.refreshToken, session.refreshExpiresAt);
  sendCreated(res, sessionPayload(session));
}

export async function login(req: Request, res: Response): Promise<void> {
  const input = req.validated as LoginInput;
  const session = await authService.login(input, getRequestMeta(req));
  setRefreshCookie(res, session.refreshToken, session.refreshExpiresAt);
  sendOk(res, sessionPayload(session));
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;
  if (!token) {
    clearRefreshCookie(res);
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Sesi tidak ditemukan. Silakan masuk kembali.' },
    });
    return;
  }

  try {
    const session = await authService.refresh(token, getRequestMeta(req));
    setRefreshCookie(res, session.refreshToken, session.refreshExpiresAt);
    sendOk(res, sessionPayload(session));
  } catch (error) {
    clearRefreshCookie(res);
    throw error;
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;
  await authService.logout(token, getRequestMeta(req));
  clearRefreshCookie(res);
  sendNoContent(res);
}

export async function me(req: Request, res: Response): Promise<void> {
  const auth = req.auth;
  if (!auth) {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Anda perlu masuk terlebih dahulu.' },
    });
    return;
  }
  sendOk(res, auth);
}
