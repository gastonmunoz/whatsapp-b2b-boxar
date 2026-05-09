import { api } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function Clases() {
  let data: any = { bookings: [] };
  let cfg: any = { tenant: null };
  try {
    data = await api('/admin-api/bookings');
    cfg = await api('/admin-api/config');
  } catch {}
  const bookings = data.bookings || [];
  const tenant = cfg.tenant;
  const today = new Date().toISOString().slice(0, 10);

  // group by date+hour+classId
  const groups: Record<string, any[]> = {};
  for (const b of bookings) {
    const dateKey = b.datetimeIso.slice(0, 10);
    (groups[dateKey] ||= []).push(b);
  }
  const dates = Object.keys(groups).sort();

  // group inside date by datetime+classId
  function groupByClass(arr: any[]): Record<string, any[]> {
    const m: Record<string, any[]> = {};
    for (const b of arr) {
      const key = `${b.datetimeIso}|${b.classId}|${b.coachName}|${b.className}`;
      (m[key] ||= []).push(b);
    }
    return m;
  }

  function capacityOf(classId: string): number {
    return tenant?.classes?.find((c: any) => c.id === classId)?.capacity ?? 16;
  }

  return (
    <div>
      <h1 className="text-3xl font-black text-brand-900 mb-6">Clases y reservas</h1>
      <div className="space-y-6">
        {dates.map(d => {
          const slots = groupByClass(groups[d]);
          const slotKeys = Object.keys(slots).sort();
          return (
            <div key={d} className="bg-white rounded-2xl border-2 border-brand-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-black text-brand-900 uppercase">
                  {new Date(d).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
                  {d === today && <span className="ml-2 text-xs px-2 py-1 bg-accent-500 text-brand-900 rounded font-bold">HOY</span>}
                </h2>
                <span className="text-sm text-brand-600">{groups[d].length} reservas</span>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {slotKeys.map(key => {
                  const arr = slots[key];
                  const sample = arr[0];
                  const time = new Date(sample.datetimeIso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
                  const reserved = arr.filter(b => b.status === 'reserved' || b.status === 'confirmed' || b.status === 'attended').length;
                  const waitlist = arr.filter(b => b.status === 'waitlist').length;
                  const cap = capacityOf(sample.classId);
                  const fillPct = Math.min(100, Math.round((reserved / cap) * 100));
                  return (
                    <div key={key} className="p-4 rounded-xl border-2 border-brand-200 bg-brand-50">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="font-black text-brand-900 uppercase text-sm">{sample.className} · {time}hs</div>
                          <div className="text-xs text-brand-600">{sample.coachName}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-black text-brand-900">{reserved}/{cap}</div>
                          {waitlist > 0 && <div className="text-[10px] text-danger-600 font-bold">{waitlist} en espera</div>}
                        </div>
                      </div>
                      <div className="h-2 bg-brand-200 rounded-full overflow-hidden">
                        <div className={`h-full ${fillPct >= 100 ? 'bg-danger-500' : fillPct >= 80 ? 'bg-accent-500' : 'bg-brand-700'}`} style={{ width: `${fillPct}%` }} />
                      </div>
                      <div className="mt-2 space-y-1">
                        {arr.slice(0, 4).map(b => (
                          <div key={b.id} className="flex justify-between text-xs">
                            <span className="text-brand-800">{b.memberName}</span>
                            <span className={`font-mono ${b.status === 'attended' ? 'text-brand-900' : b.status === 'waitlist' ? 'text-danger-600' : b.status === 'no_show' ? 'text-danger-500' : 'text-brand-600'}`}>{b.status}</span>
                          </div>
                        ))}
                        {arr.length > 4 && <div className="text-[10px] text-brand-500">+ {arr.length - 4} más</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        {!dates.length && <div className="text-brand-700">Sin reservas aun.</div>}
      </div>
    </div>
  );
}
