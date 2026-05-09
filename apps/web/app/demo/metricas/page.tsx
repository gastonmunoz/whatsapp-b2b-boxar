import { api } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function Metricas() {
  let metrics: any = { kpis: {}, top_intents: [] };
  try { metrics = await api('/admin-api/metrics'); } catch {}
  const k = metrics.kpis || {};
  const intents = metrics.top_intents || [];
  const maxIntent = Math.max(...intents.map((x: any) => x[1]), 1);
  const days = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Hoy'];
  const series = [12, 18, 15, 22, 28, 9, k.conversations_total || 8];
  const maxSeries = Math.max(...series);
  const occByHour = [
    { h: '07', pct: 65 },
    { h: '09', pct: 45 },
    { h: '18', pct: 92 },
    { h: '19', pct: 100 },
    { h: '20', pct: 70 },
  ];
  return (
    <div>
      <h1 className="text-3xl font-black text-brand-900 mb-6">Metricas</h1>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border-2 border-brand-200">
          <h2 className="font-black text-brand-900 mb-4 uppercase text-sm tracking-wide">Conversaciones · ultimos 7 dias</h2>
          <div className="flex items-end gap-3 h-40">
            {series.map((s, i) => (
              <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                <div className="w-full bg-brand-900 rounded-t-md transition-all" style={{ height: `${(s / maxSeries) * 100}%` }} />
                <div className="text-xs text-brand-600 mt-1">{days[i]}</div>
                <div className="text-[10px] text-brand-500">{s}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border-2 border-brand-200">
          <h2 className="font-black text-brand-900 mb-4 uppercase text-sm tracking-wide">Distribucion de intents</h2>
          <div className="space-y-3">
            {intents.map(([intent, count]: any) => (
              <div key={intent}>
                <div className="flex justify-between text-sm">
                  <span className="text-brand-800 font-medium">{intent}</span>
                  <span className="font-mono text-brand-600">{count}</span>
                </div>
                <div className="h-2 bg-brand-200 rounded-full overflow-hidden mt-1">
                  <div className="h-full bg-accent-500" style={{ width: `${(count / maxIntent) * 100}%` }} />
                </div>
              </div>
            ))}
            {!intents.length && <div className="text-sm text-brand-600">Sin datos.</div>}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border-2 border-brand-200">
          <h2 className="font-black text-brand-900 mb-4 uppercase text-sm tracking-wide">Ocupacion por hora del dia</h2>
          <div className="space-y-3">
            {occByHour.map(o => (
              <div key={o.h}>
                <div className="flex justify-between text-sm">
                  <span className="text-brand-800 font-bold">{o.h}:00</span>
                  <span className="font-mono text-brand-600">{o.pct}%</span>
                </div>
                <div className="h-2 bg-brand-200 rounded-full overflow-hidden mt-1">
                  <div className={`h-full ${o.pct >= 100 ? 'bg-danger-500' : o.pct >= 80 ? 'bg-accent-500' : 'bg-brand-700'}`} style={{ width: `${o.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border-2 border-brand-200">
          <h2 className="font-black text-brand-900 mb-4 uppercase text-sm tracking-wide">Performance del bot</h2>
          <div className="grid grid-cols-2 gap-4">
            <Stat k="Resolucion sin humano" v={`${k.resolution_rate_pct ?? 0}%`} />
            <Stat k="Latencia promedio" v={`${k.avg_latency_ms ?? 0}ms`} />
            <Stat k="Total escalamientos" v={k.escalations ?? 0} />
            <Stat k="Socios activos" v={k.active_members ?? 0} />
          </div>
        </div>

        <div className="bg-brand-900 p-6 rounded-2xl text-accent-400 md:col-span-2">
          <h2 className="font-black mb-2 uppercase text-sm tracking-wide">Que mejoraria con DB real</h2>
          <ul className="text-sm text-brand-200 space-y-1 list-disc list-inside">
            <li>Persistencia historica de conversaciones y reservas</li>
            <li>Multi-tenant (varios boxes en el mismo deploy, multi-sucursal)</li>
            <li>Login del owner y roles (coach del dia, recepcion)</li>
            <li>Integraciones reales (MercadoPago, Google Calendar, MODO debito automatico)</li>
            <li>Cron jobs persistentes (recordatorio cuota dia 25 + dia 5, recordatorio pre-clase 1h antes)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: any }) {
  return (
    <div className="p-3 bg-brand-50 rounded-lg border border-brand-200">
      <div className="text-[11px] uppercase tracking-wide text-brand-600 font-bold">{k}</div>
      <div className="text-2xl font-black text-brand-900 mt-1">{v}</div>
    </div>
  );
}
