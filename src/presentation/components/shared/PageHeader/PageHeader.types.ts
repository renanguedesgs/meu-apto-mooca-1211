import type { ReactNode } from 'react';

export interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}

export const DEFAULT_EYEBROW = 'APT MOOCA 1211 • PLANEJAMENTO DA REFORMA';
