import { randomUUID } from 'node:crypto';
import request from 'supertest';
import type TestAgent from 'supertest/lib/agent';
import type { Express } from 'express';

export function uniqueEmail(prefix = 'user'): string {
  return `${prefix}-${randomUUID()}@himatix.test`;
}

export const DEMO_PASSWORD = 'Password123!';

export interface SessionResult {
  accessToken: string;
  refreshCookie: string;
  userId: string;
}

export function extractRefreshCookie(response: request.Response): string {
  const cookies = response.headers['set-cookie'] as unknown as string[] | undefined;
  const cookie = cookies?.find((value) => value.startsWith('himatix_rt='));
  if (!cookie) {
    throw new Error('Refresh cookie tidak ditemukan pada response');
  }
  return cookie.split(';')[0] as string;
}

export async function registerCustomer(
  app: Express,
  agent: TestAgent = request.agent(app),
): Promise<SessionResult> {
  const email = uniqueEmail('customer');
  const response = await agent.post('/api/v1/auth/register').send({
    name: 'Test Customer',
    email,
    password: DEMO_PASSWORD,
    phone: '081234567890',
  });

  if (response.status !== 201) {
    throw new Error(`Registrasi gagal: ${response.status} ${JSON.stringify(response.body)}`);
  }

  return {
    accessToken: response.body.data.accessToken as string,
    refreshCookie: extractRefreshCookie(response),
    userId: response.body.data.user.id as string,
  };
}

export async function loginAs(
  app: Express,
  email: string,
  agent: TestAgent = request.agent(app),
): Promise<SessionResult> {
  const response = await agent.post('/api/v1/auth/login').send({ email, password: DEMO_PASSWORD });

  if (response.status !== 200) {
    throw new Error(`Login gagal: ${response.status} ${JSON.stringify(response.body)}`);
  }

  return {
    accessToken: response.body.data.accessToken as string,
    refreshCookie: extractRefreshCookie(response),
    userId: response.body.data.user.id as string,
  };
}
