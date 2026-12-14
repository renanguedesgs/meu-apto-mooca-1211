import Link from 'next/link';
import type { PurchasesOverviewDTO, RecentAmbientDTO, UserDTO } from '@/application';
import { AmbientIllustration } from '@/presentation/components/shared/AmbientIllustration';
import { PageHeader } from '@/presentation/components/shared/PageHeader';
import { RecentAmbientsCard } from '@/presentation/components/shared/RecentAmbientsCard';
import { StatusBadge } from '@/presentation/components/shared/StatusBadge';
import { cn } from '@/presentation/lib/cn';
import { brl, plural } from '@/presentation/lib/format';
import { amountSourceLabel } from '@/presentation/lib/itemLabels';
import { SummaryKpis, SummaryNotice } from '../summary/SummaryKpis';
import { buildAmbientOverview, buildNextActions, buildQuoteTiles, currentMonthLabel } from './dashboard.controller';

interface Props {
  user: UserDTO;
  overview: PurchasesOverviewDTO;
  recent: RecentAmbientDTO[];
}

const TILE_DOTS = { steel: 'bg-steel-ink', sage: 'bg-sage', amber: 'bg-amber', terra: 'bg-terra' } as const;

export function DashboardView({ user, overview, recent }: Props) {
  const ambients = buildAmbientOverview(overview);
  const next = buildNextActions(overview);
  const tiles = buildQuoteTiles(overview);
  const p = overview.quotePortfolio;

  return (
    <div className="space-y-7">
      <PageHeader
        title="Visão geral"
        description={`${user.firstName}, este é o resumo de ${currentMonthLabel()}: o que já foi orçado e pago e o que falta decidir`}
        actions={<Link href="/compras" className="btn-primary">Ver compras</Link>}
      />
      <SummaryKpis summary={overview.summary} />
      <SummaryNotice summary={overview.summary} />

      {/* Orçamentos */}
      <section className="surface p-4 sm:p-6" aria-labelledby="quotes-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="quotes-title" className="text-[22px] font-medium tracking-tight">Orçamentos</h2>
            <p className="text-sm text-ink-muted">
              {plural(p.totalQuotes, 'orçamento cadastrado', 'orçamentos cadastrados')} • {p.itemsWithSelectedQuote} item(ns) com escolha feita
            </p>
          </div>
          {p.comparedSpread !== null && p.comparedSpread > 0 && (
            <p className="num text-sm text-ink-soft">
              Comparar já mostrou <strong className="font-semibold text-sage-ink">{brl(p.comparedSpread)}</strong> de diferença
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tiles.map((t) => (
            <Link key={t.label} href={t.href} className="rounded-xl border border-line bg-white p-4 transition-colors hover:border-line-strong hover:bg-paper">
              <p className="flex items-center gap-2 text-sm text-ink-soft">
                <span aria-hidden className={cn('h-2 w-2 rounded-full', t.value > 0 ? TILE_DOTS[t.tone] : 'bg-line-strong')} />
                {t.label}
              </p>
              <p className="num mt-1 text-[28px] font-medium leading-tight">{t.value}</p>
              <p className="text-xs text-ink-muted">{t.hint}</p>
            </Link>
          ))}
        </div>
      </section>

      <RecentAmbientsCard items={recent} />

      {/* Cômodos */}
      <section aria-labelledby="rooms-title">
        <h2 id="rooms-title" className="mb-3 text-[22px] font-medium tracking-tight">Cômodos</h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {ambients.map((a) => (
            <li key={a.ambient}>
              <Link href={a.href} className="group block overflow-hidden rounded-2xl border border-line bg-white transition-colors hover:border-line-strong">
                <div className="h-24 sm:h-28"><AmbientIllustration ambient={a.ambient} /></div>
                <div className="p-3">
                  <p className="truncate font-semibold group-hover:text-sage-ink">{a.ambient}</p>
                  <p className="text-[11px] text-ink-muted">{plural(a.items, 'item', 'itens')} • {a.done}/{a.active} comprados</p>
                  <p className="num mt-1 text-sm font-semibold">{brl(a.quoted)}</p>
                  <div className="tape mt-2" title={`${a.done} de ${a.active} comprados`}>
                    <span style={{ width: `${a.progress}%` }} />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Próximas compras */}
      <section className="surface p-4 sm:p-6" aria-labelledby="next-title">
        <h2 id="next-title" className="text-[22px] font-medium tracking-tight">Próximas compras</h2>
        <p className="mb-4 text-sm text-ink-muted">Itens cotados, parciais ou que faltam comprar</p>
        {next.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line-strong px-4 py-6 text-center text-sm text-ink-muted">
            Nada pendente com situação definida. Cadastre orçamentos nos itens para eles aparecerem aqui
          </p>
        ) : (
          <ul className="grid gap-2.5 md:grid-cols-2">
            {next.map((i) => (
              <li key={i.id}>
                <Link href={`/compras/${encodeURIComponent(i.id)}`} className="flex items-start justify-between gap-3 rounded-xl border border-line bg-white p-3.5 transition-colors hover:border-sage/40">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{i.name}</p>
                    <p className="num text-xs text-ink-muted">{i.ambient} • {brl(i.quote)} • {amountSourceLabel(i)}</p>
                  </div>
                  <StatusBadge status={i.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
