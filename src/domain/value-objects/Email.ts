import { DomainError } from '../shared/DomainError';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** E-mail normalizado (minúsculas, sem espaços). */
export class Email {
  private constructor(public readonly value: string) {}

  static create(raw: string): Email {
    const v = (raw ?? '').trim().toLowerCase();
    if (!v || v.length > 254 || !EMAIL_RE.test(v)) {
      throw new DomainError('Informe um e-mail válido.', 'email');
    }
    return new Email(v);
  }

  equals(other: Email): boolean {
    return other.value === this.value;
  }

  toString(): string {
    return this.value;
  }
}
