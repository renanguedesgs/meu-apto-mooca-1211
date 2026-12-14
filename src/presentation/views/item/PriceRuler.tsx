import type { QuoteDTO } from '@/application';
import { cn } from '@/presentation/lib/cn';
import { buildRulerMarks, TICKS } from './priceRuler.controller';

const ROW_H = 40;

/**
 * Régua de preços: cada orçamento numa trena, do menor ao maior valor.
 * Mostra de relance o quanto os preços estão espalhados e onde está o escolhido.
 */
export function PriceRuler({ quotes }: { quotes: readonly QuoteDTO[] }) {
  const { marks, rows, min, max } = buildRulerMarks(quotes);
  const labelsH = rows * ROW_H;

  return (
    <figure className="mb-5" aria-label="Régua de preços dos orçamentos">
      <div className="relative mx-3 sm:mx-12" style={{ height: labelsH + 44 }}>
        {/* etiquetas */}
        {marks.map((m) => {
          const bottom = 36 + m.row * ROW_H;
          const align = m.pct < 12 ? 'left-0' : m.pct > 88 ? 'right-0' : '-translate-x-1/2';
          return (
            <div key={m.id} className="absolute" style={{ left: `${m.pct}%`, bottom }}>
              <span className="absolute bottom-0 left-0 w-px bg-ink/40" style={{ height: m.row * ROW_H + 4 }} aria-hidden />
              <div className={cn('absolute bottom-1 whitespace-nowrap', align === '-translate-x-1/2' ? '-translate-x-1/2' : align === 'left-0' ? '-translate-x-2' : '-translate-x-[calc(100%-8px)]')}>
                <p className={cn('num text-sm font-medium leading-tight', m.selected && 'text-sage-ink')}>{m.price}</p>
                <p className="max-w-[140px] truncate text-xs text-ink-muted">{m.vendor}</p>
              </div>
            </div>
          );
        })}
        {/* trena */}
        <div className="absolute inset-x-0 bottom-3 h-6 rounded-[4px] border border-amber-ink/40 bg-[#F4D27A]">
          {TICKS.map((t) => (
            <span
              key={t.pct}
              aria-hidden
              className={cn('absolute top-0 w-px bg-ink/70', t.major ? 'h-3.5' : 'h-2')}
              style={{ left: `${t.pct}%` }}
            />
          ))}
          {marks.map((m) => (
            <span
              key={m.id}
              title={`${m.vendor}: ${m.price}`}
              className={cn(
                'absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2',
                m.selected ? 'border-white bg-sage' : 'border-ink bg-white',
              )}
              style={{ left: `${m.pct}%` }}
            />
          ))}
        </div>
        <div className="num absolute inset-x-0 bottom-[-6px] flex justify-between text-[11px] text-ink-muted">
          <span>menor</span>
          <span>maior</span>
        </div>
      </div>
      <figcaption className="sr-only">Menor orçamento {min}, maior {max}</figcaption>
    </figure>
  );
}
