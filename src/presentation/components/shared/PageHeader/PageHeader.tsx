import type { PageHeaderProps } from './PageHeader.types';

/** Cabeçalho compacto: título e ações na mesma linha, para sobrar espaço para o conteúdo. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line pb-4">
      <div className="min-w-0">
        <h1 className="text-[28px] leading-tight tracking-[-0.01em] sm:text-[32px]">{title}</h1>
        {description && <p className="mt-0.5 text-sm text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
