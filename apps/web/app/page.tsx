import Link from 'next/link';

export const dynamic = 'force-dynamic';

const tiers = [
  { name: 'Starter', priceArs: '18.000', priceUsd: '18', features: ['Hasta 150 socios', '1 sucursal', '800 conversaciones/mes', 'Reservas y cancelaciones automaticas', 'Recordatorio de cuota mensual'] },
  { name: 'Pro', priceArs: '35.000', priceUsd: '35', highlight: true, features: ['Hasta 400 socios', '1 sucursal', '2.500 conversaciones/mes', 'Lista de espera automatica', 'MercadoPago integrado', 'Persecucion automatica de morosos', 'Reportes semanales'] },
  { name: 'Premium', priceArs: '65.000', priceUsd: '65', features: ['Multi-sucursal', 'Socios ilimitados', 'Conversaciones ilimitadas', 'Branding personalizado', 'Integracion Open / RX', 'Soporte prioritario'] },
];

export default function Landing() {
  return (
    <main className="min-h-screen bg-brand-50">
      <header className="border-b-2 border-brand-900 bg-brand-900">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-accent-500 flex items-center justify-center text-brand-900 font-black text-xl">B</div>
            <span className="font-black text-xl text-accent-400 tracking-wide">BOXAR</span>
          </div>
          <nav className="flex items-center gap-6 text-sm">
            <a href="#como-funciona" className="text-brand-200 hover:text-accent-400">Como funciona</a>
            <a href="#precios" className="text-brand-200 hover:text-accent-400">Precios</a>
            <Link href="/demo" className="px-4 py-2 rounded-lg bg-accent-500 text-brand-900 font-bold hover:bg-accent-400 transition">Ver demo en vivo →</Link>
          </nav>
        </div>
      </header>

      <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-brand-50">
        <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-accent-500 text-brand-900 text-xs font-bold mb-4 uppercase tracking-wider">B2B SaaS · AMBA</span>
            <h1 className="text-5xl font-black leading-tight">
              Dejá de contestar el WhatsApp del box. <span className="text-accent-400">Que lo conteste solo.</span>
            </h1>
            <p className="mt-5 text-lg text-brand-200">
              Bot de WhatsApp para boxes de CrossFit, gimnasios funcionales y estudios boutique.
              Reservas con cupo, lista de espera automática, recordatorios y cobro de cuotas — sin Excel y sin perder socios.
            </p>
            <div className="mt-8 flex gap-3 flex-wrap">
              <Link href="/demo" className="px-5 py-3 rounded-lg bg-accent-500 text-brand-900 font-bold hover:bg-accent-400 transition shadow-lg">
                Ver demo del panel →
              </Link>
              <a href="#precios" className="px-5 py-3 rounded-lg border-2 border-accent-400 text-accent-400 hover:bg-accent-400 hover:text-brand-900 font-semibold">Ver precios</a>
            </div>
            <div className="mt-6 text-sm text-brand-300">
              ✓ 60 dias gratis  ·  ✓ Setup en 1 hora  ·  ✓ Sin permanencia
            </div>
          </div>
          <div className="bg-white text-brand-900 rounded-2xl shadow-2xl p-6 border-2 border-accent-500">
            <div className="text-xs uppercase tracking-wider text-brand-600 font-bold mb-2">Conversación real</div>
            <div className="space-y-3 text-sm">
              <Bubble side="user">hola tengo lugar para las 19 hoy?</Bubble>
              <Bubble side="bot">¡Hola, Mati! Soy el asistente de Box Caballito 🏋️ Hoy 19:00 — CrossFit con Coach Dani: 3 cupos libres ✅ ¿Te reservo?</Bubble>
              <Bubble side="user">dale</Bubble>
              <Bubble side="bot">Listo, reservado para hoy 19:00 ✅ Llega 5min antes para el warm-up.</Bubble>
              <Bubble side="user">y mi cuota?</Bubble>
              <Bubble side="bot">Tu cuota de mayo está al día (pagaste el 02/05). La de junio vence el 05/06 — te voy a recordar.</Bubble>
            </div>
          </div>
        </div>
      </section>

      <section id="como-funciona" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-4xl font-black text-brand-900 text-center">Lo que el bot resuelve solo</h2>
          <p className="text-center text-brand-700 mt-3 max-w-2xl mx-auto">El 80% de los WhatsApps que contestás vos o el coach del día.</p>
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {[
              { t: 'Reservas con cupo', d: 'El socio pregunta "¿hay lugar a las 19?", el bot responde con cupos reales y lo anota. Cero overbooking.' },
              { t: 'Lista de espera automática', d: 'Si la clase está llena, lo agrega a la lista y le avisa al instante cuando libera un cupo.' },
              { t: 'Cancelaciones inteligentes', d: 'Avisa con 6hs o cae como ausente. El cupo libera y entra el siguiente de la espera.' },
              { t: 'Cobro de cuotas', d: 'Día 25: recordatorio con link MercadoPago. Día 5: segundo recordatorio. Día 10: te avisa al owner que el socio está moroso.' },
              { t: 'Lesiones escalan', d: '"me desgarré", "me lesioné", "fractura" → escalamiento inmediato al coach con contexto y cancelación automática de la semana.' },
              { t: 'Recordatorios pre-clase', d: '1 hora antes de la clase reservada: recordatorio con tip rápido. Bajá el no-show a la mitad.' },
            ].map(c => (
              <div key={c.t} className="p-6 rounded-2xl border-2 border-brand-200 bg-brand-50 hover:border-accent-500 transition">
                <div className="text-brand-900 font-black mb-2 uppercase tracking-wide">{c.t}</div>
                <div className="text-sm text-brand-700 leading-relaxed">{c.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="precios" className="py-20 bg-brand-50">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-4xl font-black text-brand-900 text-center">Precios simples</h2>
          <p className="text-center text-brand-700 mt-3">Pagas por mes. Sin permanencia. Cancelas cuando quieras.</p>
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {tiers.map(t => (
              <div key={t.name} className={`p-7 rounded-2xl bg-white border-2 ${t.highlight ? 'border-accent-500 ring-2 ring-accent-400 shadow-2xl scale-[1.02]' : 'border-brand-200'}`}>
                {t.highlight && <div className="text-xs font-black text-brand-900 bg-accent-500 inline-block px-2 py-1 rounded mb-2">MAS ELEGIDO</div>}
                <div className="text-2xl font-black text-brand-900 uppercase">{t.name}</div>
                <div className="mt-3 text-3xl font-black text-brand-900">ARS {t.priceArs}<span className="text-sm font-normal text-brand-600">/mes</span></div>
                <div className="text-xs text-brand-600">o USD {t.priceUsd}/mes</div>
                <ul className="mt-5 space-y-2 text-sm text-brand-800">
                  {t.features.map(f => <li key={f} className="flex gap-2"><span className="text-accent-600 font-black">✓</span>{f}</li>)}
                </ul>
                <Link href="/demo" className={`mt-6 block text-center px-4 py-2 rounded-lg font-bold ${t.highlight ? 'bg-brand-900 text-accent-400 hover:bg-brand-700' : 'border-2 border-brand-300 text-brand-800 hover:bg-brand-100'}`}>
                  Ver demo
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-10 border-t-2 border-brand-900 bg-brand-900 text-brand-300">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center text-sm">
          <div>BOXAR · Bot WhatsApp B2B para boxes y boutiques AMBA</div>
          <Link href="/demo" className="font-bold text-accent-400 hover:underline">Ver panel demo →</Link>
        </div>
      </footer>
    </main>
  );
}

function Bubble({ side, children }: { side: 'user' | 'bot'; children: React.ReactNode }) {
  if (side === 'user') {
    return (
      <div className="flex justify-end">
        <div className="bg-accent-500 text-brand-900 px-4 py-2 rounded-2xl rounded-br-sm max-w-[80%] font-medium">{children}</div>
      </div>
    );
  }
  return (
    <div className="flex justify-start">
      <div className="bg-brand-100 text-brand-900 px-4 py-2 rounded-2xl rounded-bl-sm max-w-[80%] border border-brand-200">{children}</div>
    </div>
  );
}
