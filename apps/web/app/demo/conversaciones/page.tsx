import { api } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function Conversaciones() {
  let convos: any = { conversations: [] };
  try { convos = await api('/admin-api/conversations'); } catch {}
  return (
    <div>
      <h1 className="text-3xl font-black text-brand-900 mb-6">Conversaciones</h1>
      <div className="space-y-4">
        {(convos.conversations || []).map((c: any) => (
          <div key={c.phone} className="bg-white rounded-2xl border-2 border-brand-200 p-5">
            <div className="flex justify-between mb-3">
              <div>
                <div className="font-mono text-xs text-brand-600">{c.phone}</div>
                <div className="font-bold text-brand-900">{c.memberName ?? '—'}</div>
                <div className="text-xs text-brand-600">intent: <span className="font-mono">{c.lastIntent}</span></div>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-bold h-fit ${c.status === 'escalated' ? 'bg-danger-500 text-white' : c.status === 'active' ? 'bg-accent-400 text-brand-900' : 'bg-brand-200 text-brand-700'}`}>{c.status}</span>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto bg-brand-50 p-3 rounded-lg">
              {(c.messages || []).map((m: any, i: number) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`px-3 py-2 rounded-2xl text-sm max-w-[75%] ${m.role === 'user' ? 'bg-accent-500 text-brand-900 rounded-br-sm font-medium' : 'bg-white text-brand-900 border border-brand-200 rounded-bl-sm'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        {!convos.conversations?.length && <div className="text-brand-700">Sin conversaciones aun. Probá el bot con el widget amarillo.</div>}
      </div>
    </div>
  );
}
