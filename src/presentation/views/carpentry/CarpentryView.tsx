'use client';

import type { CarpentryOverviewDTO } from '@/application';
import { AmbientIllustration } from '@/presentation/components/shared/AmbientIllustration';
import { PageHeader } from '@/presentation/components/shared/PageHeader';
import { cn } from '@/presentation/lib/cn';
import { num } from '@/presentation/lib/format';
import { useCarpentryView } from './useCarpentryView';

export function CarpentryView({ overview }: { overview: CarpentryOverviewDTO }) {
  const v = useCarpentryView(overview);
  const t = v.totals;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Referência técnica · lista R13"
        title="Marcenaria"
        description={`${t.pieces} peças e ${num(t.area)} m² em ${t.rows} linhas da R13`}
      />

      <div role="note" className="flex items-start gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink-soft">
        <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-steel-ink" />
        <p>
          As áreas são <strong>nominais</strong> e não incluem perdas. O painel dupla face está separado. Esta tabela é apenas uma
          referência de projeto e <strong>não soma no financeiro</strong> nem equivale à área de compra de chapas.
        </p>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {v.byAmbient.map((a) => (
          <button
            key={a.ambient}
            type="button"
            onClick={() => v.setAmbient(v.ambient === a.ambient ? '' : a.ambient)}
            aria-pressed={v.ambient === a.ambient}
            className={cn(
              'flex shrink-0 items-center gap-2 rounded-xl border p-1.5 pr-4 text-left transition-colors',
              v.ambient === a.ambient ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-line-strong',
            )}
          >
            <span className="h-9 w-12 overflow-hidden rounded-lg"><AmbientIllustration ambient={a.ambient} /></span>
            <span>
              <span className="block text-sm font-semibold">{a.ambient}</span>
              <span className={cn('num block text-xs', v.ambient === a.ambient ? 'text-white/70' : 'text-ink-muted')}>
                {a.pieces} peças • {num(a.area)} m²
              </span>
            </span>
          </button>
        ))}
      </div>

      <section className="surface space-y-4 p-4 sm:p-5" aria-label="Peças">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="search"
            className="field flex-1"
            placeholder="Buscar código, conjunto, cor, observação…"
            aria-label="Buscar peças"
            value={v.query}
            onChange={(e) => v.setQuery(e.target.value)}
          />
          <select className="field sm:w-56" aria-label="Filtrar ambiente" value={v.ambient} onChange={(e) => v.setAmbient(e.target.value)}>
            <option value="">Todos os ambientes</option>
            {v.ambients.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          {v.isFiltered && <button type="button" className="btn-ghost" onClick={v.clear}>Limpar</button>}
        </div>
        <p className="num text-sm text-ink-muted" aria-live="polite">
          {v.filteredTotals.rows} linhas • {v.filteredTotals.pieces} peças • {num(v.filteredTotals.area)} m² nominais
        </p>

        <ul className="space-y-2 md:hidden">
          {v.shown.map((s) => (
            <li key={s.id} className="rounded-xl border border-line bg-white p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{s.assembly}</p>
                  <p className="text-xs text-ink-muted">{s.ambient}</p>
                </div>
                <code className="shrink-0 rounded bg-paper-deep px-1.5 py-0.5 text-xs font-semibold">{s.code}</code>
              </div>
              <dl className="num mt-2 grid grid-cols-4 gap-2 text-xs">
                <div><dt className="text-ink-muted">Qtd.</dt><dd className="font-semibold">{s.quantity}</dd></div>
                <div className="col-span-2"><dt className="text-ink-muted">Medidas (m)</dt><dd className="font-semibold">{num(s.dimA)} × {num(s.dimB)}</dd></div>
                <div><dt className="text-ink-muted">Área m²</dt><dd className="font-semibold">{num(s.area)}</dd></div>
              </dl>
              <p className="mt-1 text-xs text-ink-muted">Espessura: {s.thicknessM !== null ? `${num(s.thicknessM * 1000)} mm` : 'a definir'}</p>
              {(s.color || s.notes || s.validation) && (
                <div className="mt-2 space-y-0.5 text-xs">
                  {s.color && <span className="inline-block rounded-full bg-sage-light px-2 py-0.5 font-semibold text-sage-ink">{s.color}</span>}
                  {s.notes && <p className="text-ink-soft">{s.notes}</p>}
                  {s.validation && <p className="text-amber-ink">{s.validation}</p>}
                </div>
              )}
            </li>
          ))}
          {v.shown.length === 0 && <li className="py-8 text-center text-ink-muted">Nenhuma peça encontrada.</li>}
        </ul>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[880px] border-collapse text-sm">
            <thead>
              <tr className="bg-paper-deep/70 text-left text-xs text-ink-muted">
                <th className="rounded-l-lg px-3 py-3 font-semibold">Ambiente / conjunto</th>
                <th className="px-3 py-3 font-semibold">Código</th>
                <th className="px-3 py-3 text-right font-semibold">Qtd.</th>
                <th className="px-3 py-3 font-semibold">Dimensões (m)</th>
                <th className="px-3 py-3 text-right font-semibold">Esp. (mm)</th>
                <th className="px-3 py-3 text-right font-semibold">Área (m²)</th>
                <th className="rounded-r-lg px-3 py-3 font-semibold">Cor / observações / validação</th>
              </tr>
            </thead>
            <tbody>
              {v.shown.map((s) => (
                <tr key={s.id} className="border-b border-line-soft align-top hover:bg-paper/70">
                  <td className="px-3 py-2.5">
                    <span className="font-semibold">{s.ambient}</span>
                    <span className="block text-xs text-ink-muted">{s.assembly}</span>
                  </td>
                  <td className="px-3 py-2.5"><code className="rounded bg-paper-deep px-1.5 py-0.5 text-xs font-semibold">{s.code}</code></td>
                  <td className="num px-3 py-2.5 text-right">{s.quantity}</td>
                  <td className="num whitespace-nowrap px-3 py-2.5">{num(s.dimA)} × {num(s.dimB)}</td>
                  <td className="num px-3 py-2.5 text-right">{s.thicknessM !== null ? num(s.thicknessM * 1000) : '—'}</td>
                  <td className="num px-3 py-2.5 text-right font-semibold">{num(s.area)}</td>
                  <td className="max-w-[360px] px-3 py-2.5 text-xs">
                    {s.color && <span className="mb-0.5 inline-block rounded-full bg-sage-light px-2 py-0.5 font-semibold text-sage-ink">{s.color}</span>}
                    {s.notes && <span className="block text-ink-soft">{s.notes}</span>}
                    {s.validation && <span className="block text-amber-ink">{s.validation}</span>}
                  </td>
                </tr>
              ))}
              {v.shown.length === 0 && (
                <tr><td colSpan={7} className="px-3 py-8 text-center text-ink-muted">Nenhuma peça encontrada.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
