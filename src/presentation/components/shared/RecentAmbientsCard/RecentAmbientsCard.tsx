import Link from 'next/link';
import type { RecentAmbientDTO } from '@/application';
import { AmbientIllustration } from '../AmbientIllustration';
import { buildRecentAmbientViews } from './RecentAmbientsCard.controller';

/** Últimos locais/ambientes acessados pelo usuário, com atalho para a lista filtrada. */
export function RecentAmbientsCard({ items }: { items: RecentAmbientDTO[] }) {
  const views = buildRecentAmbientViews(items);

  return (
    <section className="surface p-5 sm:p-6" aria-labelledby="recent-title">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <div>
          <h2 id="recent-title" className="text-[22px] font-medium tracking-tight">Últimos locais acessados</h2>
          <p className="text-sm text-ink-muted">Atalhos para os cômodos em que você mexeu por último</p>
        </div>
        <Link href="/compras" className="link shrink-0 text-sm">Ver todos</Link>
      </div>

      {views.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-strong bg-paper/60 px-5 py-8 text-center">
          <p className="text-[17px] font-semibold">Nenhum local acessado ainda</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">
            Abra um cômodo ou um item na lista de compras e ele aparece aqui com o resumo de valores
          </p>
          <Link href="/compras" className="btn-secondary mt-4">Abrir compras</Link>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {views.map((v) => (
            <li key={v.key}>
              <Link
                href={v.href}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition-colors hover:border-sage/40 hover:border-line-strong"
              >
                <div className="h-20"><AmbientIllustration ambient={v.ambient} /></div>
                <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[17px] font-semibold leading-tight">{v.ambient}</span>
                  <span aria-hidden className="text-ink-faint transition-colors group-hover:translate-x-0.5 group-hover:text-sage">→</span>
                </div>
                <span className="mt-0.5 text-xs text-ink-muted">{v.itemsLabel} • {v.when}</span>
                <dl className="num mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div><dt className="text-ink-muted">Orçado</dt><dd className="font-semibold">{v.quoted}</dd></div>
                  <div><dt className="text-ink-muted">Pago</dt><dd className="font-semibold">{v.paid}</dd></div>
                  <div><dt className="text-ink-muted">Falta</dt><dd className="font-semibold">{v.remaining}</dd></div>
                </dl>
                <div className="tape mt-3" title={v.progressLabel}>
                  <span style={{ width: `${v.progress}%` }} />
                </div>
                <span className="mt-1 text-[11px] text-ink-muted">{v.progressLabel}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
