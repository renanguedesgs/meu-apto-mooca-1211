export type KpiTone = 'default' | 'sage' | 'amber' | 'terra';

export interface KpiCardProps {
  label: string;
  value: string;
  hint?: string;
  /** Mantido por compatibilidade; o cartão é neutro (só números), a cor fica no conteúdo. */
  tone?: KpiTone;
  /** 0–100; quando informado, exibe o trilho de progresso (marcas de trena). */
  progress?: number;
  progressLabel?: string;
}

export function getKpiCardView(props: KpiCardProps) {
  const hasProgress = typeof props.progress === 'number';
  const progress = hasProgress ? Math.min(100, Math.max(0, props.progress ?? 0)) : 0;
  return {
    hasProgress,
    progress,
    progressStyle: { width: `${progress}%` },
    progressAria: props.progressLabel ?? `${Math.round(progress)}% concluído`,
    isEmpty: props.value === '—',
  };
}
