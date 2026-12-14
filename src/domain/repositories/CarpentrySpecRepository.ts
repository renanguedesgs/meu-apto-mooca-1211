import type { CarpentrySpec } from '../entities/CarpentrySpec';

export interface CarpentrySpecRepository {
  findAll(): Promise<CarpentrySpec[]>;
}
