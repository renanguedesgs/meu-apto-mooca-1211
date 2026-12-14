import { DEFAULT_EYEBROW, type PageHeaderProps } from './PageHeader.types';

export function PageHeader({ eyebrow = DEFAULT_EYEBROW, title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b-[3px] border-ink pb-6 pt-2 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-1.5 text-[clamp(32px,4vw,44px)] leading-[1.08] tracking-[-0.02em]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
