import type { ReactNode } from 'react';

export interface PageHeaderProps {
  title: string;
  /** Uma linha curta opcional abaixo do título. */
  description?: ReactNode;
  /** Botões à direita, na mesma linha do título. */
  actions?: ReactNode;
}
