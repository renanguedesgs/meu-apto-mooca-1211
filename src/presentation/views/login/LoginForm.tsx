'use client';

import { LoadingSpinner } from '@/presentation/components/shared/LoadingSpinner';
import { useLoginForm } from './useLoginForm';

export function LoginForm({ next }: { next: string }) {
  const f = useLoginForm();

  return (
    <form action={f.formAction} className="space-y-5" noValidate>
      <div>
        <h2 className="text-[28px] font-semibold tracking-tight">Entrar</h2>
        <p className="text-sm text-ink-muted">Acesso restrito aos responsáveis pela reforma.</p>
      </div>

      <input type="hidden" name="next" value={next} />

      <label className="field-label">
        E-mail
        <input
          className="field"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          defaultValue={f.state.email}
          aria-invalid={!!f.state.error}
          autoFocus
        />
      </label>

      <label className="field-label">
        Senha
        <span className="relative block">
          <input
            className="field pr-20"
            type={f.showPassword ? 'text' : 'password'}
            name="password"
            autoComplete="current-password"
            required
            aria-invalid={!!f.state.error}
          />
          <button
            type="button"
            onClick={f.togglePassword}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold text-ink-muted hover:bg-paper-deep"
            aria-pressed={f.showPassword}
          >
            {f.showPassword ? 'Ocultar' : 'Mostrar'}
          </button>
        </span>
      </label>

      {f.state.error && (
        <p role="alert" className="rounded-lg bg-terra-light px-3 py-2 text-sm text-terra-ink">{f.state.error}</p>
      )}

      <button type="submit" className="btn-primary w-full" disabled={f.pending}>
        {f.pending ? <LoadingSpinner size="sm" tone="light" label="Entrando…" /> : 'Entrar'}
      </button>
    </form>
  );
}
