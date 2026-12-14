export type SpinnerSize = 'sm' | 'md' | 'lg';

export const SPINNER_SIZES: Record<SpinnerSize, string> = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-[2.5px]',
  lg: 'h-10 w-10 border-[3px]',
};

export function spinnerClasses(size: SpinnerSize, tone: 'dark' | 'light'): string {
  const color = tone === 'light' ? 'border-white/35 border-t-white' : 'border-ink/15 border-t-sage';
  return `inline-block animate-spin rounded-full ${SPINNER_SIZES[size]} ${color}`;
}

/** Larguras variadas para o skeleton parecer conteúdo real. */
export const SKELETON_ROW_WIDTHS = ['w-11/12', 'w-9/12', 'w-10/12', 'w-7/12', 'w-8/12'] as const;
