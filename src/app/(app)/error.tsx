'use client';

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="surface mx-auto mt-10 max-w-lg p-8 text-center">
      <p className="eyebrow">Algo deu errado</p>
      <h1 className="mt-2 text-3xl font-semibold">Não foi possível carregar esta página</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Verifique sua conexão. Se o problema continuar, confira as variáveis de ambiente do banco na Vercel.
      </p>
      <button type="button" className="btn-primary mt-6" onClick={reset}>Tentar novamente</button>
    </div>
  );
}
