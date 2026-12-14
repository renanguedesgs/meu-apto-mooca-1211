'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { logoutAction } from '@/presentation/actions/auth.actions';
import { isActivePath, NAV_ITEMS } from './navItems';

export function useNavMenu() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, startLogout] = useTransition();

  // Fecha o menu mobile ao navegar.
  useEffect(() => setMobileOpen(false), [pathname]);

  // Trava o scroll do fundo com o menu mobile aberto.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return {
    items: NAV_ITEMS.map((item) => ({ ...item, active: isActivePath(pathname, item.href) })),
    mobileOpen,
    toggleMobile: () => setMobileOpen((v) => !v),
    closeMobile: () => setMobileOpen(false),
    loggingOut,
    logout: () => startLogout(() => logoutAction()),
  };
}
