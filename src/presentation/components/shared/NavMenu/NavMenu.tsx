'use client';

import Link from 'next/link';
import type { UserDTO } from '@/application';
import { cn } from '@/presentation/lib/cn';
import { LoadingSpinner } from '../LoadingSpinner';
import { ICON_PATHS, type NavIcon } from './navItems';
import { useNavMenu } from './useNavMenu';

function Icon({ name, className }: { name: NavIcon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

function Avatar({ initials }: { initials: string }) {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage text-[13px] font-bold text-white ring-2 ring-white">
      {initials}
    </span>
  );
}

/**
 * Navegação: barra superior (todas as telas) + barra de abas fixa embaixo no celular.
 * O menu do usuário (nome, e-mail, sair) abre pelo avatar.
 */
export function NavMenu({ user }: { user: UserDTO }) {
  const nav = useNavMenu();

  return (
    <>
      <nav aria-label="Navegação principal" className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-4 px-4 sm:h-16 sm:px-7">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Mooca 1211 — início">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink font-display text-[15px] font-bold text-paper">M</span>
            <span className="text-[16px] font-semibold">Mooca 1211</span>
          </Link>

          <ul className="ml-6 hidden items-center gap-1 md:flex">
            {nav.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  className={cn(
                    'relative rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                    item.active ? 'text-ink' : 'text-ink-muted hover:bg-paper-deep hover:text-ink',
                  )}
                >
                  {item.label}
                  {item.active && <span className="absolute inset-x-3 -bottom-[13px] h-[3px] rounded-full bg-sage" />}
                </Link>
              </li>
            ))}
          </ul>

          <div ref={nav.menuRef} className="relative ml-auto">
            <button
              type="button"
              onClick={nav.toggleUserMenu}
              aria-expanded={nav.userMenuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-3 rounded-full p-0.5 pr-0.5 transition-colors hover:bg-paper-deep md:pl-3"
            >
              <span className="hidden text-right leading-tight md:block">
                <span className="block text-sm font-semibold">{user.name}</span>
                <span className="block text-xs text-ink-muted">{user.email}</span>
              </span>
              <Avatar initials={user.initials} />
            </button>
            {nav.userMenuOpen && (
              <div role="menu" className="absolute right-0 top-12 w-64 animate-fade-up rounded-xl border border-line bg-white p-2 shadow-lift">
                <div className="border-b border-line-soft px-3 pb-2 pt-1">
                  <p className="truncate font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-ink-muted">{user.email}</p>
                </div>
                <button type="button" role="menuitem" onClick={nav.logout} disabled={nav.loggingOut} className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-terra-ink hover:bg-terra-light/60">
                  {nav.loggingOut ? <LoadingSpinner size="sm" label="Saindo…" /> : 'Sair da conta'}
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Abas no celular */}
      <nav
        aria-label="Navegação"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <ul className="grid grid-cols-4">
          {nav.items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={item.active ? 'page' : undefined}
                className={cn('flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold transition-colors', item.active ? 'text-sage-ink' : 'text-ink-muted')}
              >
                <span className={cn('grid h-8 w-12 place-items-center rounded-full transition-colors', item.active && 'bg-sage-light')}>
                  <Icon name={item.icon} className="h-[22px] w-[22px]" />
                </span>
                {item.short}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
