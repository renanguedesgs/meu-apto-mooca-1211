export type NavIcon = 'home' | 'cart' | 'ruler' | 'database';

export interface NavItem {
  href: string;
  label: string;
  short: string;
  icon: NavIcon;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { href: '/', label: 'Visão geral', short: 'Início', icon: 'home' },
  { href: '/compras', label: 'Compras', short: 'Compras', icon: 'cart' },
  { href: '/marcenaria', label: 'Marcenaria', short: 'Marcenaria', icon: 'ruler' },
  { href: '/dados', label: 'Dados & backup', short: 'Dados', icon: 'database' },
];

export function isActivePath(pathname: string, href: string): boolean {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

/** Desenhos dos ícones (traço 24×24). */
export const ICON_PATHS: Record<NavIcon, string> = {
  home: 'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-5.5h4V20',
  cart: 'M3 4h2.5l2.2 10.5h10.6L20.5 7H7M9.5 19.5a1 1 0 1 0 0 .01M17 19.5a1 1 0 1 0 0 .01',
  ruler: 'M4 16.5 16.5 4l3.5 3.5L7.5 20 4 16.5ZM8 13l1.5 1.5M10.5 10.5 12 12M13 8l1.5 1.5',
  database: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
};
