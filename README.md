# BoxAR

> Bot WhatsApp para boxes de CrossFit y gimnasios boutique AMBA: reservas, lista de espera y control de cuotas 24/7.

**Vertical target:** Boxes de CrossFit, gimnasios funcionales y estudios boutique (yoga, pilates, spinning) con 100-600 socios en AMBA.

## Conversacion ejemplo

```
Socio: hola tengo lugar para las 19 hoy?
Bot:   ¡Hola, Mati! Soy el asistente de Box Caballito 🏋️
       Hoy 19:00 — CrossFit con Coach Dani: 3 cupos libres ✅
       ¿Te reservo?
Socio: dale
Bot:   Listo, reservado para hoy 19:00 ✅ Llega 5min antes para el warm-up.
```

## Stack

- Monorepo (apps/api + apps/web)
- API: Express + TypeScript serverless en Vercel, Anthropic Claude (Sonnet 4.5)
- Panel admin: Next.js 14 App Router + Tailwind
- State in-memory (Map) — sin DB

## Setup local

```bash
cd apps/api && npm i && npm run dev
cd apps/web && npm i && npm run dev
```

API en :3000 (configurable), web en :3000 también — cambiá puertos en scripts si chocan.

## Endpoints curl

```bash
# health
curl https://[API_URL]/

# probar el bot (sin Kapso)
curl -X POST https://[API_URL]/api/test \
  -H "Content-Type: application/json" \
  -d '{"phone":"+5491150000000","message":"querría reservar la clase de las 19"}'

# admin
curl https://[API_URL]/admin-api/metrics
curl https://[API_URL]/admin-api/bookings
curl https://[API_URL]/admin-api/members
```

## Conectar a Kapso

1. Configurar `KAPSO_WEBHOOK_SECRET` en envs.
2. En el panel de Kapso, registrar webhook URL: `https://[API_URL]/api/webhook`
3. El payload esperado: `{ from, text: { body }, id }` o variantes (el código tolera).

## Variables de entorno

### apps/api
```
ANTHROPIC_API_KEY=
KAPSO_API_KEY=
KAPSO_WEBHOOK_SECRET=
ALLOWED_ORIGINS=http://localhost:3000,https://[WEB_URL]
NODE_ENV=production
```

### apps/web
```
NEXT_PUBLIC_API_URL=https://[API_URL]
```

## Estado del MVP

- **Sin DB**, multi-tenant ni auth.
- **Single tenant demo** (Box Caballito, Caballito CABA) precargado.
- **State en memoria** — se reinicia con cold starts.
- Para versión vendible: Supabase + auth + multi-business + integraciones reales (MercadoPago, Google Calendar, MODO).

## Para vender este bot

- **ICP**: dueño de box CrossFit / boutique AMBA con 100-400 socios, hoy operando con WhatsApp + planilla, perdiendo 1-2 hs/día contestando reservas.
- **Pitch en 1 línea**: "Tu WhatsApp atiende solo. Vos coacheas. El bot anota, recuerda, persigue morosos y libera cupos automáticamente."
- **ROI claro**: a ARS 35k/mes (Pro), reemplaza 1/3 de un recepcionista part-time. ROI en mes 1.
- **Onboarding**: 1 sesión de 1 hora para cargar clases, planes y staff. Listo para producción ese mismo día.
