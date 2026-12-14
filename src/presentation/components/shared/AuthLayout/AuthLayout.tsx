import type { ReactNode } from 'react';
import { AUTH_CONTENT } from './AuthLayout.content';

/** Layout limpo, exclusivo da tela de login. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-ink text-paper lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: 'repeating-linear-gradient(90deg, #F6F4F0 0 1px, transparent 1px 28px)' }} />
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sage/40 blur-3xl" />
        <p className="relative text-[11px] font-bold uppercase tracking-[0.2em] text-paper/60">{AUTH_CONTENT.eyebrow}</p>
        <div className="relative">
          <h1 className="font-display text-[56px] font-semibold leading-[1.02] tracking-[-0.03em] text-paper">{AUTH_CONTENT.title}</h1>
          <p className="mt-4 max-w-md text-lg text-paper/70">{AUTH_CONTENT.subtitle}</p>
        </div>
        <dl className="relative grid grid-cols-3 gap-6 border-t border-paper/15 pt-8">
          {AUTH_CONTENT.highlights.map((h) => (
            <div key={h.label}>
              <dt className="sr-only">{h.label}</dt>
              <dd>
                <span className="block font-display text-3xl font-semibold text-paper">{h.value}</span>
                <span className="mt-1 block text-xs text-paper/60">{h.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </aside>
      <main className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 lg:hidden">
            <p className="eyebrow">{AUTH_CONTENT.eyebrow}</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight">{AUTH_CONTENT.title}</h1>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
