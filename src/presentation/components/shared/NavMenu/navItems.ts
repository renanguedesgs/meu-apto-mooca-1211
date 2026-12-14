export interface NavItem {
  href: string;
  label: string;
  short: string;
  description: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { href: '/', label: 'Visão geral', short: 'Início', description: 'Resumo financeiro e últimos locais' },
  { href: '/compras', label: 'Compras', short: 'Compras', description: 'Itens, orçamentos e links' },
  { href: '/marcenaria', label: 'Marcenaria', short: 'R13', description: 'Referência técnica de peças' },
  { href: '/dados', label: 'Dados & backup', short: 'Dados', description: 'Exportar e importar' },
];

export function isActivePath(pathname: string, href: string): boolean {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}
