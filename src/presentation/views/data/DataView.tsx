'use client';

import { ConfirmModal } from '@/presentation/components/shared/ConfirmModal';
import { LoadingSpinner } from '@/presentation/components/shared/LoadingSpinner';
import { PageHeader } from '@/presentation/components/shared/PageHeader';
import { useDataView } from './useDataView';

interface Props {
  itemCount: number;
  subItemCount: number;
  quoteCount: number;
}

function ActionCard({ title, children, action }: { title: string; children: React.ReactNode; action: React.ReactNode }) {
  return (
    <article className="surface flex flex-col p-5 sm:p-6">
      <h2 className="text-xl font-medium tracking-tight">{title}</h2>
      <div className="mt-1.5 flex-1 text-sm text-ink-muted">{children}</div>
      <div className="mt-5">{action}</div>
    </article>
  );
}

export function DataView({ itemCount, subItemCount, quoteCount }: Props) {
  const v = useDataView();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dados e segurança"
        description="Os registros ficam no banco de dados (Supabase) e são compartilhados entre os dois acessos. Exporte backups periódicos."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <ActionCard
          title="Backup JSON"
          action={<a href="/api/export/json" className="btn-primary w-full" download>Exportar backup JSON</a>}
        >
          Cópia completa de {itemCount} itens, {quoteCount} orçamentos e {subItemCount} links, pronta para reimportar.
        </ActionCard>
        <ActionCard
          title="Planilha CSV"
          action={<a href="/api/export/csv" className="btn-secondary w-full" download>Exportar CSV</a>}
        >
          Separador <code className="rounded bg-paper-deep px-1">;</code> e UTF-8 com BOM — abre direto no Excel em português.
        </ActionCard>
        <ActionCard
          title="Importar backup"
          action={
            <>
              <input ref={v.inputRef} type="file" accept=".json,application/json" hidden onChange={v.onFileChange} />
              <button type="button" className="btn-secondary w-full" onClick={v.pickFile} disabled={v.pending}>
                {v.pending ? <LoadingSpinner size="sm" label="Importando…" /> : 'Importar backup'}
              </button>
            </>
          }
        >
          Aceita backups desta aplicação (de qualquer versão) e também o <strong>backup JSON do protótipo antigo</strong>.
        </ActionCard>
      </div>

      {v.error && !v.file && (
        <p role="alert" className="rounded-xl border border-terra/20 bg-terra-light px-4 py-3 text-sm text-terra-ink">{v.error}</p>
      )}
      {v.success && (
        <p role="status" className="rounded-xl border border-sage/25 bg-sage-light px-4 py-3 text-sm text-sage-ink">{v.success}</p>
      )}

      <ConfirmModal
        open={!!v.file}
        tone="danger"
        title="Substituir os dados atuais?"
        description={
          <>
            Os {itemCount} itens atuais serão <strong>substituídos</strong> pelos registros de <strong>{v.file?.name}</strong> para
            todos os usuários. Recomendamos exportar um backup antes.
          </>
        }
        confirmLabel="Substituir dados"
        pending={v.pending}
        error={v.error}
        onConfirm={v.confirmImport}
        onCancel={v.cancelImport}
      />
    </div>
  );
}
