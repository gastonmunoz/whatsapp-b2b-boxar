import Link from 'next/link';
import TestBotWidget from '@/components/TestBotWidget';

const nav = [
  { href: '/demo', label: 'Dashboard' },
  { href: '/demo/conversaciones', label: 'Conversaciones' },
  { href: '/demo/clases', label: 'Clases y reservas' },
  { href: '/demo/socios', label: 'Socios y cuotas' },
  { href: '/demo/configuracion', label: 'Configuracion' },
  { href: '/demo/metricas', label: 'Metricas' },
];

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-brand-50">
      <aside className="w-64 bg-brand-900 text-brand-100 flex flex-col">
        <div className="p-5 border-b border-brand-700">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-accent-500 flex items-center justify-center text-brand-900 font-black">B</div>
            <span className="font-black text-accent-400 tracking-wide">BOXAR</span>
          </Link>
          <div className="mt-3 text-xs text-brand-200 font-semibold">Box Caballito</div>
          <div className="text-[10px] text-brand-400">Caballito, CABA · Demo</div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map(n => (
            <Link key={n.href} href={n.href} className="block px-3 py-2 rounded-md text-sm hover:bg-brand-700 hover:text-accent-400 transition">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 text-[11px] text-brand-400 border-t border-brand-700">
          MVP demo · state in-memory
        </div>
      </aside>
      <main className="flex-1">
        <div className="p-8 max-w-6xl">{children}</div>
      </main>
      <TestBotWidget />
    </div>
  );
}
