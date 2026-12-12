import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { DEMO_PASSWORD, loginAs, registerCustomer } from './helpers';

const app = createApp();
const EVENT_SLUG = 'summer-fest-music-festival';

function bearer(token: string): { Authorization: string } {
  return { Authorization: `Bearer ${token}` };
}

async function getEvent() {
  const response = await request(app).get(`/api/v1/events/${EVENT_SLUG}`);
  expect(response.status).toBe(200);
  return response.body.data as {
    id: string;
    ticketTypes: Array<{ id: string; remaining: number }>;
  };
}

async function createOrder(token: string, eventId: string, ticketTypeId: string, quantity = 1) {
  const attendees = Array.from({ length: quantity }, (_, index) => ({
    name: `Peserta ${index + 1}`,
  }));
  return request(app)
    .post('/api/v1/orders')
    .set(bearer(token))
    .send({ eventId, items: [{ ticketTypeId, quantity, attendees }] });
}

describe('Ticketing', () => {
  it('membuat order, membayar, menerbitkan tiket, dan check-in', async () => {
    const customer = await loginAs(app, 'customer@himatix.dev');
    const event = await getEvent();
    const ticketType = event.ticketTypes[0]!;
    const remainingBefore = ticketType.remaining;

    const created = await createOrder(customer.accessToken, event.id, ticketType.id, 2);
    expect(created.status).toBe(201);
    expect(created.body.data.orderNumber).toMatch(/^HTX-/);
    expect(created.body.data.total).toBeGreaterThan(0);
    const orderId = created.body.data.orderId as string;

    const afterCreate = await request(app).get(`/api/v1/events/${EVENT_SLUG}`);
    expect(afterCreate.body.data.ticketTypes[0].remaining).toBe(remainingBefore - 2);

    const detail = await request(app)
      .get(`/api/v1/orders/${orderId}`)
      .set(bearer(customer.accessToken));
    expect(detail.body.data.status).toBe('pending');
    expect(detail.body.data.tickets).toHaveLength(2);
    expect(detail.body.data.tickets.every((ticket: { status: string }) => ticket.status === 'reserved')).toBe(true);

    const paid = await request(app)
      .post(`/api/v1/orders/${orderId}/pay`)
      .set(bearer(customer.accessToken))
      .send({ method: 'qris' });
    expect(paid.status).toBe(200);
    expect(paid.body.data.status).toBe('paid');
    expect(paid.body.data.paymentReference).toMatch(/^PAY-/);
    expect(paid.body.data.tickets.every((ticket: { status: string }) => ticket.status === 'valid')).toBe(true);

    const tickets = await request(app)
      .get('/api/v1/tickets')
      .set(bearer(customer.accessToken));
    expect(tickets.body.data.length).toBeGreaterThanOrEqual(2);

    const checker = await loginAs(app, 'checkin@himatix.dev');
    const qrToken = paid.body.data.tickets[0].qrToken as string;
    const checkin = await request(app)
      .post('/api/v1/checkin/validate')
      .set(bearer(checker.accessToken))
      .send({ token: qrToken });
    expect(checkin.status).toBe(200);
    expect(checkin.body.data.status).toBe('checked_in');

    const duplicate = await request(app)
      .post('/api/v1/checkin/validate')
      .set(bearer(checker.accessToken))
      .send({ token: qrToken });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('CONFLICT');
  });

  it('membatalkan order dan mengembalikan kuota', async () => {
    const customer = await loginAs(app, 'customer@himatix.dev');
    const event = await getEvent();
    const ticketType = event.ticketTypes[1]!;
    const remainingBefore = ticketType.remaining;

    const created = await createOrder(customer.accessToken, event.id, ticketType.id, 1);
    expect(created.status).toBe(201);

    const cancelled = await request(app)
      .post(`/api/v1/orders/${created.body.data.orderId}/cancel`)
      .set(bearer(customer.accessToken));
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.data.status).toBe('cancelled');

    const afterCancel = await request(app).get(`/api/v1/events/${EVENT_SLUG}`);
    const typeAfter = afterCancel.body.data.ticketTypes.find(
      (type: { id: string }) => type.id === ticketType.id,
    );
    expect(typeAfter.remaining).toBe(remainingBefore);
  });

  it('menolak akses organizer dan check-in untuk customer', async () => {
    const customer = await loginAs(app, 'customer@himatix.dev');

    const overview = await request(app)
      .get('/api/v1/organizer/overview')
      .set(bearer(customer.accessToken));
    expect(overview.status).toBe(403);

    const checkin = await request(app)
      .get('/api/v1/checkin/events')
      .set(bearer(customer.accessToken));
    expect(checkin.status).toBe(403);

    const owner = await loginAs(app, 'owner@himatix.dev');
    const organizerOrders = await request(app)
      .get('/api/v1/organizer/orders')
      .set(bearer(owner.accessToken));
    expect(organizerOrders.status).toBe(200);
    expect(organizerOrders.body.data.length).toBeGreaterThanOrEqual(1);
  });

  it('tidak mengizinkan pengguna lain membayar order milik orang lain', async () => {
    const ownerCustomer = await loginAs(app, 'customer@himatix.dev');
    const event = await getEvent();
    const created = await createOrder(
      ownerCustomer.accessToken,
      event.id,
      event.ticketTypes[0]!.id,
      1,
    );
    expect(created.status).toBe(201);

    const otherEmail = `other-${Date.now()}@himatix.test`;
    const other = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Pengguna Lain', email: otherEmail, password: DEMO_PASSWORD });
    expect(other.status).toBe(201);

    const payAttempt = await request(app)
      .post(`/api/v1/orders/${created.body.data.orderId}/pay`)
      .set(bearer(other.body.data.accessToken as string))
      .send({ method: 'ewallet' });
    expect(payAttempt.status).toBe(404);

    await request(app)
      .post(`/api/v1/orders/${created.body.data.orderId}/cancel`)
      .set(bearer(ownerCustomer.accessToken));
  });

  it('membatasi scoping organizer pada event miliknya', async () => {
    const customer = await registerCustomer(app);
    const event = await getEvent();
    const created = await createOrder(
      customer.accessToken,
      event.id,
      event.ticketTypes[0]!.id,
      1,
    );

    const owner = await loginAs(app, 'owner@himatix.dev');
    const detail = await request(app)
      .get(`/api/v1/organizer/orders/${created.body.data.orderId}`)
      .set(bearer(owner.accessToken));
    expect(detail.status).toBe(200);
    expect(detail.body.data.id).toBe(created.body.data.orderId);

    const list = await request(app)
      .get('/api/v1/organizer/orders')
      .set(bearer(owner.accessToken));
    const ids = (list.body.data as Array<{ id: string }>).map((order) => order.id);
    expect(ids).toContain(created.body.data.orderId);

    await request(app)
      .post(`/api/v1/orders/${created.body.data.orderId}/cancel`)
      .set(bearer(customer.accessToken));
  });

  it('membatasi endpoint admin hanya untuk super admin', async () => {
    const staff = await loginAs(app, 'staff@himatix.dev');
    const denied = await request(app)
      .get('/api/v1/admin/users')
      .set(bearer(staff.accessToken));
    expect(denied.status).toBe(403);

    const superadmin = await loginAs(app, 'superadmin@himatix.dev');
    const users = await request(app)
      .get('/api/v1/admin/users')
      .set(bearer(superadmin.accessToken));
    expect(users.status).toBe(200);
    expect(users.body.meta.total).toBeGreaterThanOrEqual(6);

    const organizers = await request(app)
      .get('/api/v1/admin/organizers')
      .set(bearer(superadmin.accessToken));
    expect(organizers.status).toBe(200);
    expect(organizers.body.data.length).toBeGreaterThanOrEqual(1);
  });
});
