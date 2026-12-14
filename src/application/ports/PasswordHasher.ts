export interface PasswordHasher {
  hash(plain: string): Promise<string>;
  verify(plain: string, hash: string): Promise<boolean>;
  /** Hash válido usado para igualar o tempo de resposta quando o usuário não existe. */
  readonly dummyHash: string;
}
