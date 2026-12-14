import bcrypt from 'bcryptjs';
import type { PasswordHasher } from '@/application';

const COST = 12;

export class BcryptPasswordHasher implements PasswordHasher {
  /** Hash de uma senha aleatória descartada — só serve para igualar o tempo de resposta. */
  readonly dummyHash = '$2b$12$HaBWZtzQGPlpl4EyABTVb.Fm43oOS07BHFrupPH/9sHnG8OR.w3.K';

  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, COST);
  }

  async verify(plain: string, hash: string): Promise<boolean> {
    try {
      return await bcrypt.compare(plain, hash);
    } catch {
      return false;
    }
  }
}
