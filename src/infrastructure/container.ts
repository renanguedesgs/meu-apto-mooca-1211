import 'server-only';
import {
  BackupExportService,
  BudgetItemService,
  CarpentryService,
  LoginUseCase,
  RecentAmbientService,
  UserQueryService,
} from '@/application';
import { DefaultBackupSerializer } from './backup/DefaultBackupSerializer';
import { getSql } from './database/client';
import { PgAmbientAccessRepository } from './repositories/PgAmbientAccessRepository';
import { PgBudgetItemRepository } from './repositories/PgBudgetItemRepository';
import { PgCarpentrySpecRepository } from './repositories/PgCarpentrySpecRepository';
import { PgUserRepository } from './repositories/PgUserRepository';
import { BcryptPasswordHasher } from './security/BcryptPasswordHasher';
import { CryptoIdGenerator } from './security/CryptoIdGenerator';

/**
 * Composition root: único lugar que conhece as implementações concretas.
 * As fábricas são preguiçosas para não abrir conexão durante o build.
 */
const ids = new CryptoIdGenerator();
const hasher = new BcryptPasswordHasher();
const serializer = new DefaultBackupSerializer();

const budgetRepo = () => new PgBudgetItemRepository(getSql());
const userRepo = () => new PgUserRepository(getSql());

export const container = {
  login: () => new LoginUseCase(userRepo(), hasher),
  userQuery: () => new UserQueryService(userRepo()),
  budgetItems: () => new BudgetItemService(budgetRepo(), ids),
  recentAmbients: () => new RecentAmbientService(new PgAmbientAccessRepository(getSql()), budgetRepo()),
  backup: () => new BackupExportService(budgetRepo(), serializer, ids),
  carpentry: () => new CarpentryService(new PgCarpentrySpecRepository(getSql())),
};
