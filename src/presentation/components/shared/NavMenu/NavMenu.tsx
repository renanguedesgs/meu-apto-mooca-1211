'use client';

import Link from 'next/link';
import type { UserDTO } from '@/application';
import { cn } from '@/presentation/lib/cn';
import { LoadingSpinner } from '../LoadingSpinner';
import { useNavMenu } from './useNavMenu';

function Avatar({ initials }: { initials: string }) {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage text-[13px] font-bold text-white ring-2 ring-white">
      {initials}
    </span>
  );
}

/** Navegação principal responsiva com usuário logado e botão de sair. */
export function NavMenu({ user }: { user: UserDTO }) {
  const nav = useNavMenu();

  return (
    <nav aria-label="Navegação principal" className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-4 px-4 sm:px-7">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Mooca 1211 — início">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink font-display text-[15px] font-bold text-paper">M</span>
          <span className="leading-tight">
            <span className="block font-display text-[17px] font-semibold tracking-tight">Mooca 1211</span>
            <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink-muted">Reforma</span>
          </span>
        </Link>

        <ul className="ml-6 hidden items-center gap-1 md:flex">
          {nav.items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={item.active ? 'page' : undefined}
                className={cn(
                  'relative rounded-lg px-3 py-2 text-sm font-semibold transition',
                  item.active ? 'text-ink' : 'text-ink-muted hover:bg-paper-deep hover:text-ink',
                )}
              >
                {item.label}
                {item.active && <span className="absolute inset-x-3 -bottom-[13px] h-[3px] rounded-full bg-sage" />}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          <div className="text-right leading-tight">
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-ink-muted">{user.email}</p>
          </div>
          <Avatar initials={user.initials} />
          <button type="button" onClick={nav.logout} disabled={nav.loggingOut} className="btn-ghost btn-sm">
            {nav.loggingOut ? <LoadingSpinner size="sm" /> : 'Sair'}
          </button>
        </div>

        <button
          type="button"
          className="btn-ghost ml-auto px-2.5 md:hidden"
          aria-expanded={nav.mobileOpen}
          aria-controls="mobile-menu"
          aria-label={nav.mobileOpen ? 'Fechar menu' : 'Abrir menu'}
          onClick={nav.toggleMobile}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            {nav.mobileOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {nav.mobileOpen && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 animate-fade-up bg-paper md:hidden">
          <div className="flex h-full flex-col px-4 pb-6 pt-4">
            <div className="surface mb-4 flex items-center gap-3 p-4">
              <Avatar initials={user.initials} />
              <div className="min-w-0">
                <p className="truncate font-semibold">{user.name}</p>
                <p className="truncate text-xs text-ink-muted">{user.email}</p>
              </div>
            </div>
            <ul className="space-y-1.5">
              {nav.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={nav.closeMobile}
                    aria-current={item.active ? 'page' : undefined}
                    className={cn(
                      'flex items-center justify-between rounded-xl border px-4 py-3.5 transition',
                      item.active ? 'border-sage/40 bg-sage-light/60' : 'border-transparent hover:bg-paper-deep',
                    )}
                  >
                    <span>
                      <span className="block font-display text-lg font-semibold">{item.label}</span>
                      <span className="block text-xs text-ink-muted">{item.description}</span>
                    </span>
                    <span aria-hidden className="text-ink-faint">→</span>
                  </Link>
                </li>
              ))}
            </ul>
            <button type="button" onClick={nav.logout} disabled={nav.loggingOut} className="btn-secondary mt-auto w-full">
              {nav.loggingOut ? <LoadingSpinner size="sm" label="Saindo…" /> : 'Sair da conta'}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
