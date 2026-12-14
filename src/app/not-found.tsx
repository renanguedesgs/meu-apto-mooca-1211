import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="text-center">
        <p className="eyebrow">Erro 404</p>
        <h1 className="mt-2 text-4xl font-semibold">Página não encontrada</h1>
        <Link href="/" className="btn-primary mt-6">Voltar ao início</Link>
      </div>
    </main>
  );
}
