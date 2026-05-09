'use client';
import { useState } from 'react';

type Msg = { role: 'user' | 'bot'; text: string };

export default function TestBotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setMsgs(m => [...m, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);
    try {
      const r = await fetch('/api/test-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: '+5491150000000', message: userMsg }),
      });
      const j = await r.json();
      setMsgs(m => [...m, { role: 'bot', text: j.bot_response || '(sin respuesta)' }]);
    } catch {
      setMsgs(m => [...m, { role: 'bot', text: '(error de red)' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 px-5 py-3 rounded-full bg-accent-500 text-brand-900 font-bold shadow-2xl hover:bg-accent-400 z-50 flex items-center gap-2 border-2 border-brand-900">
          🏋️ Probar el bot
        </button>
      )}
      {open && (
        <div className="fixed bottom-6 right-6 w-96 h-[520px] bg-white rounded-2xl shadow-2xl border-2 border-brand-900 flex flex-col z-50">
          <div className="p-4 bg-brand-900 text-accent-400 rounded-t-xl flex items-center justify-between">
            <div>
              <div className="font-bold text-sm">Probar como socio</div>
              <div className="text-[11px] text-brand-300">Box Caballito · WhatsApp</div>
            </div>
            <button onClick={() => setOpen(false)} className="text-brand-300 hover:text-white">✕</button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-brand-50">
            {msgs.length === 0 && (
              <div className="text-xs text-brand-700 p-3 bg-white rounded-lg border border-brand-200">
                Escribi como si fueras un socio: "tengo lugar a las 19 hoy?", "estoy al dia con la cuota?", "me lesione el tobillo".
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`px-3 py-2 rounded-2xl text-sm max-w-[85%] ${m.role === 'user' ? 'bg-accent-500 text-brand-900 rounded-br-sm font-medium' : 'bg-white text-brand-900 border border-brand-200 rounded-bl-sm'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && <div className="text-xs text-brand-600">escribiendo...</div>}
          </div>
          <div className="p-3 border-t border-brand-200 flex gap-2 bg-white rounded-b-xl">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') send(); }}
              placeholder="Escribi un mensaje..."
              className="flex-1 px-3 py-2 rounded-lg border border-brand-200 text-sm focus:outline-none focus:border-accent-500"
            />
            <button onClick={send} disabled={loading} className="px-4 py-2 rounded-lg bg-brand-900 text-accent-400 text-sm font-bold hover:bg-brand-700 disabled:opacity-50">
              Enviar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
