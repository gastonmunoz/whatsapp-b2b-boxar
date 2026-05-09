import { api } from '@/lib/api';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Dashboard() {
  let metrics: any = { kpis: {}, top_intents: [] };
  let convos: any = { conversations: [] };
  try {
    metrics = await api('/admin-api/metrics');
    convos = await api('/admin-api/conversations');
  } catch {}
  const k = metrics.kpis || {};
  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-black text-brand-900">Dashboard</h1>
        <p className="text-brand-700 mt-1 text-sm">Box Caballito · {new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Kpi label="Conversaciones (total)" value={k.conversations_total ?? 0} />
        <Kpi label="% resuelto sin humano" value={`${k.resolution_rate_pct ?? 0}%`} accent />
        <Kpi label="Reservas hoy" value={k.bookings_today ?? 0} />
        <Kpi label="Ocupacion media hoy" value={`${k.avg_class_occupancy_pct ?? 0}%`} accent />
        <Kpi label="Socios activos" value={k.active_members ?? 0} />
        <Kpi label="Cuotas vencidas" value={k.members_overdue ?? 0} warn />
        <Kpi label="Por vencer" value={k.members_due_soon ?? 0} />
        <Kpi label="Latencia prom. (ms)" value={k.avg_latency_ms ?? 0} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Panel title="Ultimas conversaciones">
          <div className="divide-y divide-brand-200">
            {(convos.conversations || []).slice(0, 8).map((c: any) => (
              <div key={c.phone} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-mono text-xs text-brand-600">{c.phone}</div>
                  <div className="text-sm text-brand-900 mt-0.5 font-semibold">{c.memberName ?? '—'} · <span className="text-brand-600 font-normal">{c.lastIntent ?? 'general'}</span></div>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
            {!convos.conversations?.length && <div className="py-6 text-sm text-brand-600">Sin conversaciones aun.</div>}
          </div>
        </Panel>

        <Panel title="Top intents">
          <div className="space-y-3">
            {(metrics.top_intents || []).map(([intent, count]: any) => {
              const max = Math.max(...metrics.top_intents.map((x: any) => x[1]), 1);
              return (
                <div key={intent}>
                  <div className="flex justify-between text-sm">
                    <span className="text-brand-800 font-medium">{intent}</span>
                    <span className="text-brand-600 font-mono">{count}</span>
                  </div>
                  <div className="h-2 bg-brand-200 rounded-full mt-1 overflow-hidden">
                    <div className="h-full bg-accent-500" style={{ width: `${(count / max) * 100}%` }} />
                  </div>
                </div>
              );
            })}
            {!metrics.top_intents?.length && <div className="text-sm text-brand-600">Sin datos.</div>}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Kpi({ label, value, accent, warn }: { label: string; value: any; accent?: boolean; warn?: boolean }) {
  return (
    <div className={`p-4 rounded-xl bg-white border-2 ${accent ? 'border-accent-500' : warn ? 'border-danger-500' : 'border-brand-200'}`}>
      <div className="text-[11px] uppercase tracking-wider text-brand-600 font-bold">{label}</div>
      <div className={`text-2xl font-black mt-1 ${warn ? 'text-danger-500' : 'text-brand-900'}`}>{value}</div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="p-6 rounded-2xl bg-white border-2 border-brand-200">
      <h2 className="font-black text-brand-900 mb-4 uppercase tracking-wide text-sm">{title}</h2>
      {children}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: 'bg-accent-400 text-brand-900',
    closed: 'bg-brand-200 text-brand-700',
    escalated: 'bg-danger-500 text-white',
  };
  return <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${map[status] ?? 'bg-gray-100'}`}>{status}</span>;
}
