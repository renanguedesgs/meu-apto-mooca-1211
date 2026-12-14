import type { ReactNode } from 'react';

export interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  /** Linha pequena acima do título (ex.: nome do item). */
  eyebrow?: string;
  title: string;
  /** Abas opcionais logo abaixo do título. */
  tabs?: ReactNode;
  /** Rodapé fixo (botões). */
  footer: ReactNode;
  children: ReactNode;
  /** Largura no desktop. */
  size?: 'sm' | 'md' | 'lg';
  busy?: boolean;
  onSubmit?: (e: React.FormEvent) => void;
}

export const MODAL_WIDTH: Record<NonNullable<ModalShellProps['size']>, string> = {
  sm: 'sm:w-[min(460px,94vw)]',
  md: 'sm:w-[min(600px,94vw)]',
  lg: 'sm:w-[min(760px,94vw)]',
};
