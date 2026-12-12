import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('Events publik', () => {
  it('menampilkan event published dengan pagination', async () => {
    const response = await request(app).get('/api/v1/events');

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.data)).toBe(true);
    expect(response.body.data.length).toBeGreaterThanOrEqual(6);
    expect(response.body.meta.total).toBeGreaterThanOrEqual(6);
    expect(response.body.data[0].minPrice).toEqual(expect.any(Number));
    expect(response.body.data[0].category).toHaveProperty('slug');
    expect(response.body.data[0].organizer.name).toBe('Soundwave Organizer');
  });

  it('memfilter event featured', async () => {
    const response = await request(app).get('/api/v1/events?featured=true');

    expect(response.status).toBe(200);
    expect(response.body.data.length).toBe(4);
    expect(response.body.data.every((event: { isFeatured: boolean }) => event.isFeatured)).toBe(
      true,
    );
  });

  it('memfilter berdasarkan kategori dan pencarian', async () => {
    const byCategory = await request(app).get('/api/v1/events?category=workshop');
    expect(byCategory.status).toBe(200);
    expect(byCategory.body.data).toHaveLength(1);
    expect(byCategory.body.data[0].slug).toBe('creative-workshop-design-thinking');

    const byQuery = await request(app).get('/api/v1/events?q=tech');
    expect(byQuery.status).toBe(200);
    expect(byQuery.body.data[0].title).toBe('Tech Summit Indonesia');
  });

  it('menampilkan detail event berdasarkan slug', async () => {
    const response = await request(app).get('/api/v1/events/summer-fest-music-festival');

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe('Summer Fest Music Festival');
    expect(response.body.data.description).toEqual(expect.any(String));
  });

  it('mengembalikan 404 untuk slug yang tidak ada', async () => {
    const response = await request(app).get('/api/v1/events/tidak-ada-event');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('menampilkan daftar kategori', async () => {
    const response = await request(app).get('/api/v1/event-categories');
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(8);
  });

  it('validasi query tidak valid', async () => {
    const response = await request(app).get('/api/v1/events?perPage=999');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('health check melaporkan database up', async () => {
    const response = await request(app).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.body.data.database).toBe('up');
  });
});
