export type KpiTone = 'default' | 'sage' | 'amber' | 'terra';

export interface KpiCardProps {
  label: string;
  value: string;
  hint?: string;
  tone?: KpiTone;
  /** 0–100; quando informado, exibe barra de progresso. */
  progress?: number;
  progressLabel?: string;
}

const TONES: Record<KpiTone, { accent: string; bar: string }> = {
  default: { accent: 'bg-ink/80', bar: 'bg-ink' },
  sage: { accent: 'bg-sage', bar: 'bg-sage' },
  amber: { accent: 'bg-amber', bar: 'bg-amber' },
  terra: { accent: 'bg-terra', bar: 'bg-terra' },
};

export function getKpiCardView(props: KpiCardProps) {
  const tone = TONES[props.tone ?? 'default'];
  const hasProgress = typeof props.progress === 'number';
  const progress = hasProgress ? Math.min(100, Math.max(0, props.progress ?? 0)) : 0;
  return {
    accentClass: tone.accent,
    barClass: tone.bar,
    hasProgress,
    progress,
    progressStyle: { width: `${progress}%` },
    progressAria: props.progressLabel ?? `${Math.round(progress)}% concluído`,
    isEmpty: props.value === '—',
  };
}
