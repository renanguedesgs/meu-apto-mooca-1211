'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { logoutAction } from '@/presentation/actions/auth.actions';
import { isActivePath, NAV_ITEMS } from './navItems';

export function useNavMenu() {
  const pathname = usePathname();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [loggingOut, startLogout] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => setUserMenuOpen(false), [pathname]);

  // Fecha o menu do usuário ao clicar fora ou apertar Esc.
  useEffect(() => {
    if (!userMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setUserMenuOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [userMenuOpen]);

  return {
    items: NAV_ITEMS.map((item) => ({ ...item, active: isActivePath(pathname, item.href) })),
    userMenuOpen,
    toggleUserMenu: () => setUserMenuOpen((v) => !v),
    menuRef,
    loggingOut,
    logout: () => startLogout(() => logoutAction()),
  };
}
