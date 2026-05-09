import express, { Request, Response, NextFunction } from 'express';
import { processMessage } from './bot/engine';
import { store } from './state/store';
import { DEMO_TENANT } from './tenant/demo-tenant';
import { verifyKapsoHmac } from './security/hmac';

export function createApp() {
  const app = express();

  // CORS
  app.use((req, res, next) => {
    const allowed = (process.env.ALLOWED_ORIGINS || '*').split(',');
    const origin = req.headers.origin;
    if (allowed.includes('*') || (origin && allowed.includes(origin))) {
      res.setHeader('Access-Control-Allow-Origin', origin || '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,X-Kapso-Signature');
    if (req.method === 'OPTIONS') { res.status(204).end(); return; }
    next();
  });

  // raw body for HMAC
  app.use('/api/webhook', express.raw({ type: '*/*' }));
  app.use(express.json({ limit: '1mb' }));

  // Health
  app.get('/', (_req, res) => {
    const uptimeSec = Math.floor((Date.now() - new Date(store.startedAt).getTime()) / 1000);
    res.json({
      ok: true,
      product: 'BoxAR',
      slug: 'boxar',
      vertical: 'Boxes CrossFit y gimnasios boutique AMBA',
      version: '0.1.0',
      uptime_seconds: uptimeSec,
      demo_business: DEMO_TENANT.name,
      active_conversations: Array.from(store.conversations.values()).filter(c => c.status === 'active').length,
      deployed_at: store.startedAt,
    });
  });

  // Webhook Kapso
  app.post('/api/webhook', async (req: Request, res: Response) => {
    const raw = (req.body instanceof Buffer ? req.body.toString('utf8') : JSON.stringify(req.body));
    if (!verifyKapsoHmac(raw, req.headers['x-kapso-signature'] as string | undefined)) {
      res.status(401).json({ ok: false, error: 'invalid_signature' });
      return;
    }
    let payload: any;
    try { payload = JSON.parse(raw); } catch { res.status(400).json({ ok: false, error: 'invalid_json' }); return; }

    const messageId = payload?.id || payload?.message_id;
    if (messageId && store.processedMessageIds.has(messageId)) {
      res.json({ ok: true, deduped: true });
      return;
    }
    if (messageId) {
      store.processedMessageIds.add(messageId);
      if (store.processedMessageIds.size > 100) {
        const first = store.processedMessageIds.values().next().value;
        if (first) store.processedMessageIds.delete(first);
      }
    }

    const phone = payload?.from || payload?.phone || 'unknown';
    const text = payload?.text?.body || payload?.message || payload?.body || '';
    if (!text) { res.json({ ok: true, skipped: true }); return; }

    const result = await processMessage(phone, text);
    res.json({ ok: true, intent: result.intent, escalated: result.escalated });
  });

  // Test endpoint (no HMAC)
  app.post('/api/test', async (req: Request, res: Response) => {
    const { phone, message, memberName } = req.body || {};
    if (!phone || !message) {
      res.status(400).json({ ok: false, error: 'phone and message required' });
      return;
    }
    const result = await processMessage(phone, message, memberName);
    const today = new Date().toISOString().slice(0, 10);
    const upcoming = store.bookings
      .filter(b => (b.status === 'reserved' || b.status === 'confirmed') && b.datetimeIso >= new Date().toISOString())
      .sort((a, b) => a.datetimeIso.localeCompare(b.datetimeIso))[0];
    res.json({
      ok: true,
      bot_response: result.botResponse,
      intent_detected: result.intent,
      escalated: result.escalated,
      business_state: {
        active_conversations: Array.from(store.conversations.values()).filter(c => c.status === 'active').length,
        bookings_today: store.bookings.filter(b => b.datetimeIso.slice(0, 10) === today).length,
        next_booking: upcoming ? { member: upcoming.memberName, datetime: upcoming.datetimeIso, class: upcoming.className, coach: upcoming.coachName } : null,
        members_overdue: Array.from(store.members.values()).filter(m => m.duesStatus === 'overdue').length,
      },
      latency_ms: result.latencyMs,
    });
  });

  // Admin API
  app.get('/admin-api/conversations', (_req, res) => {
    const list = Array.from(store.conversations.values())
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    res.json({ ok: true, total: list.length, conversations: list });
  });

  app.get('/admin-api/conversations/:phone', (req, res) => {
    const c = store.conversations.get(req.params.phone);
    if (!c) { res.status(404).json({ ok: false }); return; }
    res.json({ ok: true, conversation: c });
  });

  app.get('/admin-api/metrics', (_req, res) => {
    const lats = store.metrics.latencies;
    const avg = lats.length ? Math.round(lats.reduce((a, b) => a + b, 0) / lats.length) : 0;
    const today = new Date().toISOString().slice(0, 10);
    const bookingsToday = store.bookings.filter(b => b.datetimeIso.slice(0, 10) === today);
    const intentCounts: Record<string, number> = {};
    for (const c of store.conversations.values()) {
      for (const m of c.messages) if (m.intent) intentCounts[m.intent] = (intentCounts[m.intent] || 0) + 1;
    }
    const overdue = Array.from(store.members.values()).filter(m => m.duesStatus === 'overdue').length;
    const dueSoon = Array.from(store.members.values()).filter(m => m.duesStatus === 'due_soon').length;
    res.json({
      ok: true,
      kpis: {
        conversations_total: store.metrics.totalConversations,
        resolved_without_human: store.metrics.resolvedWithoutHuman,
        escalations: store.metrics.escalations,
        resolution_rate_pct: store.metrics.totalConversations
          ? Math.round((store.metrics.resolvedWithoutHuman / store.metrics.totalConversations) * 100)
          : 0,
        avg_latency_ms: avg,
        bookings_today: bookingsToday.length,
        active_members: store.members.size,
        members_overdue: overdue,
        members_due_soon: dueSoon,
        avg_class_occupancy_pct: computeAvgOccupancy(),
      },
      top_intents: Object.entries(intentCounts).sort((a, b) => b[1] - a[1]).slice(0, 5),
    });
  });

  app.get('/admin-api/config', (_req, res) => {
    res.json({ ok: true, tenant: DEMO_TENANT });
  });

  app.get('/admin-api/bookings', (_req, res) => {
    const sorted = [...store.bookings].sort((a, b) => a.datetimeIso.localeCompare(b.datetimeIso));
    res.json({ ok: true, total: sorted.length, bookings: sorted });
  });

  app.get('/admin-api/members', (_req, res) => {
    const list = Array.from(store.members.values());
    res.json({ ok: true, total: list.length, members: list });
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('app_error', err);
    res.status(500).json({ ok: false, error: err.message });
  });

  return app;
}

function computeAvgOccupancy(): number {
  const today = new Date().toISOString().slice(0, 10);
  const todays = store.bookings.filter(b => b.datetimeIso.slice(0, 10) === today && b.status !== 'cancelled' && b.status !== 'waitlist');
  if (todays.length === 0) return 0;
  const byClass: Record<string, number> = {};
  for (const b of todays) {
    const key = `${b.classId}|${b.datetimeIso}`;
    byClass[key] = (byClass[key] || 0) + 1;
  }
  const tenant = DEMO_TENANT;
  const ratios: number[] = [];
  for (const key of Object.keys(byClass)) {
    const classId = key.split('|')[0];
    const cls = tenant.classes.find(c => c.id === classId);
    if (cls) ratios.push(byClass[key] / cls.capacity);
  }
  if (ratios.length === 0) return 0;
  return Math.round((ratios.reduce((a, b) => a + b, 0) / ratios.length) * 100);
}
