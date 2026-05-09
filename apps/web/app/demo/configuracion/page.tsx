import { api } from '@/lib/api';

export const dynamic = 'force-dynamic';

const dayNames = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'];

export default async function Config() {
  let data: any = { tenant: null };
  try { data = await api('/admin-api/config'); } catch {}
  const t = data.tenant;
  if (!t) return <div>Sin datos</div>;

  const classMap: Record<string, any> = {};
  for (const c of t.classes) classMap[c.id] = c;
  const coachMap: Record<string, any> = {};
  for (const c of t.coaches) coachMap[c.id] = c;

  // Group schedule by day
  const byDay: Record<number, any[]> = {};
  for (const s of t.weeklySchedule) (byDay[s.day] ||= []).push(s);

  return (
    <div>
      <h1 className="text-3xl font-black text-brand-900 mb-2">Configuracion</h1>
      <p className="text-sm text-brand-600 mb-8">Solo lectura en MVP. En version vendible: editable y persistido en Supabase.</p>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <Section title="El box">
          <Field k="Nombre" v={t.name} />
          <Field k="Direccion" v={t.address} />
          <Field k="Telefono" v={t.phone} />
          <Field k="Horarios" v={t.hours} />
          <Field k="Cancelacion" v={`Cutoff ${t.cancellationCutoffHours}hs antes`} />
        </Section>

        <Section title="Coaches">
          {t.coaches.map((v: any) => (
            <div key={v.id} className="py-2 border-b border-brand-200 last:border-0">
              <div className="font-bold text-brand-900">{v.alias ?? v.name}</div>
              <div className="text-xs text-brand-600">{v.specialty}</div>
            </div>
          ))}
        </Section>

        <Section title="Tipos de clase">
          <table className="w-full text-sm">
            <tbody>
              {t.classes.map((s: any) => (
                <tr key={s.id} className="border-b border-brand-200 last:border-0">
                  <td className="py-2 text-brand-800 font-bold uppercase text-xs">{s.name}</td>
                  <td className="py-2 text-brand-600 text-xs">{s.type}</td>
                  <td className="py-2 text-brand-900 font-black text-right">cupo {s.capacity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section title="Planes mensuales">
          <table className="w-full text-sm">
            <tbody>
              {t.plans.map((p: any) => (
                <tr key={p.code} className="border-b border-brand-200 last:border-0">
                  <td className="py-2 text-brand-800 font-bold">{p.name}</td>
                  <td className="py-2 text-brand-900 font-black text-right">ARS {p.priceArs.toLocaleString('es-AR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      </div>

      <Section title="Grilla semanal de clases">
        <div className="grid grid-cols-7 gap-2">
          {[1, 2, 3, 4, 5, 6].map(d => (
            <div key={d}>
              <div className="text-xs font-black text-brand-900 uppercase mb-2 text-center">{dayNames[d]}</div>
              <div className="space-y-1">
                {(byDay[d] || []).sort((a, b) => a.hour - b.hour).map((s, i) => {
                  const cls = classMap[s.classId];
                  const coach = coachMap[s.coachId];
                  return (
                    <div key={i} className="text-[11px] p-2 rounded bg-brand-50 border border-brand-200">
                      <div className="font-bold text-brand-900">{String(s.hour).padStart(2, '0')}:00</div>
                      <div className="text-brand-700 truncate">{cls?.name}</div>
                      <div className="text-brand-500 text-[10px] truncate">{coach?.alias}</div>
                    </div>
                  );
                })}
                {!(byDay[d] || []).length && <div className="text-[10px] text-brand-400 text-center">—</div>}
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-2xl border-2 border-brand-200">
      <h2 className="font-black text-brand-900 mb-4 uppercase text-sm tracking-wide">{title}</h2>
      {children}
    </div>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div className="py-2 border-b border-brand-200 last:border-0">
      <div className="text-xs uppercase tracking-wide text-brand-600 font-bold">{k}</div>
      <div className="text-brand-900">{v}</div>
    </div>
  );
}
