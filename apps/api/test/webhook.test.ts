import request from 'supertest';
import { createApp } from '../src/app';

describe('BoxAR API', () => {
  const app = createApp();

  it('GET / returns ok health', async () => {
    const r = await request(app).get('/');
    expect(r.status).toBe(200);
    expect(r.body.ok).toBe(true);
    expect(r.body.product).toBe('BoxAR');
    expect(r.body.demo_business).toContain('Box Caballito');
  });

  it('POST /api/test returns bot response for booking', async () => {
    const r = await request(app).post('/api/test').send({
      phone: '+5491150000000', message: 'querria reservar la clase de las 19',
    });
    expect(r.status).toBe(200);
    expect(r.body.bot_response).toBeTruthy();
    expect(r.body.intent_detected).toBe('book_class');
  });

  it('POST /api/test detects injury and escalates', async () => {
    const r = await request(app).post('/api/test').send({
      phone: '+5491150009999', message: 'me lesione el tobillo, no puedo ir',
    });
    expect(r.body.intent_detected).toBe('injury_report');
    expect(r.body.escalated).toBe(true);
  });

  it('POST /api/webhook rejects invalid HMAC in production', async () => {
    const orig = process.env.NODE_ENV;
    const origSecret = process.env.KAPSO_WEBHOOK_SECRET;
    process.env.NODE_ENV = 'production';
    process.env.KAPSO_WEBHOOK_SECRET = 'shhh';
    const app2 = createApp();
    const r = await request(app2).post('/api/webhook')
      .set('Content-Type', 'application/json')
      .set('X-Kapso-Signature', 'sha256=bogus')
      .send({ from: '+5491150000000', text: { body: 'hola' } });
    expect(r.status).toBe(401);
    process.env.NODE_ENV = orig;
    process.env.KAPSO_WEBHOOK_SECRET = origSecret;
  });

  it('GET /admin-api/metrics returns kpis', async () => {
    const r = await request(app).get('/admin-api/metrics');
    expect(r.status).toBe(200);
    expect(r.body.kpis).toBeDefined();
    expect(typeof r.body.kpis.conversations_total).toBe('number');
    expect(typeof r.body.kpis.active_members).toBe('number');
  });

  it('GET /admin-api/bookings returns list', async () => {
    const r = await request(app).get('/admin-api/bookings');
    expect(r.body.ok).toBe(true);
    expect(Array.isArray(r.body.bookings)).toBe(true);
  });

  it('GET /admin-api/members returns list', async () => {
    const r = await request(app).get('/admin-api/members');
    expect(r.body.ok).toBe(true);
    expect(r.body.members.length).toBeGreaterThan(0);
  });

  it('GET /admin-api/config returns tenant', async () => {
    const r = await request(app).get('/admin-api/config');
    expect(r.body.tenant.name).toContain('Box Caballito');
  });
});
