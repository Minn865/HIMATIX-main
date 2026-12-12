import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { loginAs, registerCustomer } from './helpers';

const app = createApp();

describe('RBAC', () => {
  it('menolak akses admin untuk customer', async () => {
    const session = await registerCustomer(app);

    const response = await request(app)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${session.accessToken}`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');
  });

  it('menolak akses admin tanpa autentikasi', async () => {
    const response = await request(app).get('/api/v1/admin/overview');
    expect(response.status).toBe(401);
  });

  it('mengizinkan super admin melihat overview dengan data nyata', async () => {
    const session = await loginAs(app, 'superadmin@himatix.dev');

    const response = await request(app)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${session.accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.users).toBeGreaterThanOrEqual(6);
    expect(response.body.data.organizers).toBeGreaterThanOrEqual(1);
    expect(response.body.data.publishedEvents).toBeGreaterThanOrEqual(6);
  });

  it('memberi permission organizer scoped pada akun owner', async () => {
    const session = await loginAs(app, 'owner@himatix.dev');

    const me = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${session.accessToken}`);

    expect(me.status).toBe(200);
    expect(me.body.data.roles).toEqual(
      expect.arrayContaining([
        { key: 'organizer_owner', organizerId: expect.any(String) },
      ]),
    );
    expect(me.body.data.organizerIds).toHaveLength(1);
    expect(me.body.data.permissions).toContain('event:publish');
  });
});
