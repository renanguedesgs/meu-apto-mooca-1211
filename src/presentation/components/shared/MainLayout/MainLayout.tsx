import type { ReactNode } from 'react';
import type { UserDTO } from '@/application';
import { cn } from '@/presentation/lib/cn';
import { NavMenu } from '../NavMenu';
import { MAIN_LAYOUT } from './MainLayout.config';

/** Layout padrão das áreas autenticadas: navegação fixa + conteúdo + rodapé de fontes. */
export function MainLayout({ user, children }: { user: UserDTO; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-3 focus:py-2 focus:text-white">
        Pular para o conteúdo
      </a>
      <NavMenu user={user} />
      <main id="conteudo" className={cn('mx-auto w-full flex-1 px-4 pb-8 pt-5 sm:px-7 sm:py-8', MAIN_LAYOUT.maxWidth)}>
        {children}
      </main>
      <footer className={cn('mx-auto w-full px-4 pb-28 text-xs leading-relaxed text-ink-muted sm:px-7 md:pb-8', MAIN_LAYOUT.maxWidth)}>
        <div className="border-t border-line pt-5">{MAIN_LAYOUT.footer}</div>
      </footer>
    </div>
  );
}
