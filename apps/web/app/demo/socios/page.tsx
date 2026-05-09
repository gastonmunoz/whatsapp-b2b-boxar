import { api } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function Socios() {
  let data: any = { members: [] };
  let cfg: any = { tenant: null };
  try {
    data = await api('/admin-api/members');
    cfg = await api('/admin-api/config');
  } catch {}
  const planMap: Record<string, any> = {};
  if (cfg.tenant) {
    for (const p of cfg.tenant.plans) planMap[p.code] = p;
  }
  return (
    <div>
      <h1 className="text-3xl font-black text-brand-900 mb-6">Socios y cuotas</h1>
      <div className="bg-white rounded-2xl border-2 border-brand-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-brand-900 text-accent-400">
            <tr>
              <th className="text-left px-4 py-3 uppercase text-xs">Socio</th>
              <th className="text-left px-4 py-3 uppercase text-xs">Telefono</th>
              <th className="text-left px-4 py-3 uppercase text-xs">Plan</th>
              <th className="text-left px-4 py-3 uppercase text-xs">Cuota mes</th>
              <th className="text-left px-4 py-3 uppercase text-xs">Estado</th>
              <th className="text-left px-4 py-3 uppercase text-xs">Accion</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-200">
            {(data.members || []).map((m: any) => {
              const plan = planMap[m.planCode];
              return (
                <tr key={m.phone} className="hover:bg-brand-50">
                  <td className="px-4 py-3 font-bold text-brand-900">{m.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-brand-600">{m.phone}</td>
                  <td className="px-4 py-3 text-brand-700">{plan?.name ?? m.planCode}</td>
                  <td className="px-4 py-3 text-brand-700">{plan ? `ARS ${plan.priceArs.toLocaleString('es-AR')}` : '—'}</td>
                  <td className="px-4 py-3">
                    {m.duesStatus === 'overdue' && <span className="px-2 py-1 bg-danger-500 text-white rounded text-xs font-bold">VENCIDA</span>}
                    {m.duesStatus === 'due_soon' && <span className="px-2 py-1 bg-accent-400 text-brand-900 rounded text-xs font-bold">POR VENCER</span>}
                    {m.duesStatus === 'paid' && <span className="px-2 py-1 bg-brand-200 text-brand-900 rounded text-xs font-bold">AL DIA ✓</span>}
                  </td>
                  <td className="px-4 py-3">
                    {m.duesStatus !== 'paid' && (
                      <button className="text-xs px-3 py-1 rounded bg-brand-900 text-accent-400 font-bold hover:bg-brand-700">Mandar recordatorio</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-brand-600 mt-3">En MVP los recordatorios son demo. En la versión Pro se mandan automáticamente día 25 + día 5 + alerta al owner día 10.</p>
    </div>
  );
}
