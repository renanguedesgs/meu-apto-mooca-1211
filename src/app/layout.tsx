import '@fontsource-variable/inter';
import '@fontsource-variable/fraunces';
import './globals.css';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: { default: 'Mooca 1211 | Compras da reforma', template: '%s • Mooca 1211' },
  description: 'Materiais, fornecedores, orçamentos e pagamentos da reforma em um só lugar.',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#F6F4F0',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
