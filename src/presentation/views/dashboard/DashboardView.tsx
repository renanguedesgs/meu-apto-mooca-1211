import Link from 'next/link';
import type { PurchasesOverviewDTO, RecentAmbientDTO, UserDTO } from '@/application';
import { PageHeader } from '@/presentation/components/shared/PageHeader';
import { RecentAmbientsCard } from '@/presentation/components/shared/RecentAmbientsCard';
import { StatusBadge } from '@/presentation/components/shared/StatusBadge';
import { brl, plural } from '@/presentation/lib/format';
import { SummaryKpis, SummaryNotice } from '../summary/SummaryKpis';
import { buildAmbientOverview, buildNextActions, greeting } from './dashboard.controller';

interface Props {
  user: UserDTO;
  overview: PurchasesOverviewDTO;
  recent: RecentAmbientDTO[];
}

export function DashboardView({ user, overview, recent }: Props) {
  const ambients = buildAmbientOverview(overview);
  const next = buildNextActions(overview);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}, ${user.firstName}.`}
        description="Materiais, fornecedores, orçamentos e pagamentos em um só lugar."
        actions={
          <>
            <Link href="/compras" className="btn-primary">Abrir compras</Link>
            <Link href="/marcenaria" className="btn-secondary">Marcenaria R13</Link>
          </>
        }
      />
      <SummaryKpis summary={overview.summary} />
      <SummaryNotice summary={overview.summary} />
      <RecentAmbientsCard items={recent} />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="surface p-5 sm:p-6" aria-labelledby="amb-title">
          <h2 id="amb-title" className="text-[22px] font-semibold tracking-tight">Panorama por ambiente</h2>
          <p className="mb-4 text-sm text-ink-muted">Clique em um cômodo para ver a lista filtrada.</p>
          <ul className="divide-y divide-line-soft">
            {ambients.map((a) => (
              <li key={a.ambient}>
                <Link href={a.href} className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3 sm:grid-cols-[1fr_110px_110px_90px]">
                  <span>
                    <span className="block font-semibold group-hover:text-sage">{a.ambient}</span>
                    <span className="text-xs text-ink-muted">{plural(a.items, 'item', 'itens')} • {a.toConfirm} a confirmar</span>
                  </span>
                  <span className="num text-right text-sm"><span className="block text-[11px] text-ink-muted">Orçado</span>{brl(a.quoted)}</span>
                  <span className="num hidden text-right text-sm sm:block"><span className="block text-[11px] text-ink-muted">Pago</span>{brl(a.paid)}</span>
                  <span className="num hidden text-right text-sm sm:block"><span className="block text-[11px] text-ink-muted">Comprados</span>{a.done}/{a.active}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="surface p-5 sm:p-6" aria-labelledby="next-title">
          <h2 id="next-title" className="text-[22px] font-semibold tracking-tight">Próximas compras</h2>
          <p className="mb-4 text-sm text-ink-muted">Itens cotados, parciais ou que faltam comprar.</p>
          {next.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line-strong px-4 py-6 text-center text-sm text-ink-muted">
              Nenhum item pendente com situação definida. Atualize as situações na lista de compras.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {next.map((i) => (
                <li key={i.id} className="rounded-xl border border-line bg-white p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold leading-snug">{i.name}</p>
                    <StatusBadge status={i.status} />
                  </div>
                  <p className="num mt-1 text-xs text-ink-muted">{i.ambient} • orçado {brl(i.quote)} • falta {brl(i.remaining)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
