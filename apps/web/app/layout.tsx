import './globals.css';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'BoxAR — Bot WhatsApp para boxes y gimnasios boutique AMBA',
  description: 'Reservas, lista de espera y control de cuotas 24/7 por WhatsApp. Sin Excel. Sin perder socios.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body>{children}</body>
    </html>
  );
}
