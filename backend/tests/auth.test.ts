import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { DEMO_PASSWORD, extractRefreshCookie, registerCustomer, uniqueEmail } from './helpers';

const app = createApp();

describe('Auth', () => {
  it('registrasi customer baru dan mengembalikan sesi', async () => {
    const email = uniqueEmail('register');
    const agent = request.agent(app);

    const response = await agent.post('/api/v1/auth/register').send({
      name: 'Rani Baru',
      email,
      password: DEMO_PASSWORD,
      phone: '081200000000',
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe(email);
    expect(response.body.data.user.passwordHash).toBeUndefined();
    expect(response.body.data.accessToken).toEqual(expect.any(String));
    expect(response.body.data.roles).toEqual([{ key: 'customer', organizerId: null }]);
    expect(response.body.data.permissions).toContain('profile:read');
    extractRefreshCookie(response);
  });

  it('menolak email duplikat', async () => {
    const email = uniqueEmail('duplicate');
    const payload = { name: 'Duplikat', email, password: DEMO_PASSWORD };

    const first = await request(app).post('/api/v1/auth/register').send(payload);
    const second = await request(app).post('/api/v1/auth/register').send(payload);

    expect(first.status).toBe(201);
    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe('CONFLICT');
  });

  it('menolak password lemah dengan detail validasi', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({
      name: 'Lemah',
      email: uniqueEmail('weak'),
      password: 'abc',
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details.length).toBeGreaterThan(0);
  });

  it('login gagal memberi pesan generik', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'tidak-ada@himatix.test', password: DEMO_PASSWORD });

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe('Email atau password salah.');
  });

  it('login berhasil lalu /auth/me mengembalikan profil dan permission', async () => {
    const session = await registerCustomer(app);
    const email = uniqueEmail('login');
    await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Login Test', email, password: DEMO_PASSWORD });

    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email, password: DEMO_PASSWORD });

    expect(login.status).toBe(200);

    const me = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);

    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe(email);
    expect(me.body.data.user.id).toBe(login.body.data.user.id);
    expect(session.accessToken).toEqual(expect.any(String));
  });

  it('menolak /auth/me tanpa token', async () => {
    const response = await request(app).get('/api/v1/auth/me');
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rotasi refresh token dan mendeteksi reuse', async () => {
    const agent = request.agent(app);
    const session = await registerCustomer(app, agent);

    const firstRefresh = await agent.post('/api/v1/auth/refresh');
    expect(firstRefresh.status).toBe(200);
    expect(firstRefresh.body.data.accessToken).toEqual(expect.any(String));

    const reuse = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', session.refreshCookie);

    expect(reuse.status).toBe(401);
  });

  it('logout mencabut sesi refresh', async () => {
    const agent = request.agent(app);
    await registerCustomer(app, agent);

    const logout = await agent.post('/api/v1/auth/logout');
    expect(logout.status).toBe(204);

    const refresh = await agent.post('/api/v1/auth/refresh');
    expect(refresh.status).toBe(401);
  });
});
