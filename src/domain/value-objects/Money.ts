import { DomainError } from '../shared/DomainError';

/**
 * Valor monetário em BRL, armazenado em centavos inteiros (sem erro de ponto flutuante).
 * Sempre não negativo — o sistema registra orçamentos e pagamentos, nunca estornos.
 */
export class Money {
  private constructor(public readonly cents: number) {}

  static zero(): Money {
    return new Money(0);
  }

  static fromCents(cents: number): Money {
    if (!Number.isInteger(cents) || cents < 0) {
      throw new DomainError('Valor monetário inválido.');
    }
    return new Money(cents);
  }

  /** Converte reais (ex.: 80.56) para Money, arredondando para centavos. */
  static fromReais(reais: number): Money {
    if (!Number.isFinite(reais) || reais < 0) {
      throw new DomainError('Informe um valor monetário válido e positivo.');
    }
    return new Money(Math.round(reais * 100));
  }

  /**
   * Interpreta texto digitado pelo usuário, mantendo a regra do protótipo:
   * - vazio → null ("Não informado")
   * - com vírgula → formato BR ("1.234,56": pontos são milhar)
   * - sem vírgula → número simples ("1234.56")
   */
  static parse(input: string | null | undefined, field?: string): Money | null {
    const v = (input ?? '').trim().replace(/^R\$\s*/i, '');
    if (!v) return null;
    const normalized = v.includes(',') ? v.replace(/\./g, '').replace(',', '.') : v;
    const n = Number(normalized);
    if (!Number.isFinite(n) || n < 0) {
      throw new DomainError('Informe um valor monetário válido e positivo.', field);
    }
    return new Money(Math.round(n * 100));
  }

  static sum(values: ReadonlyArray<Money | null | undefined>): Money {
    return new Money(values.reduce<number>((acc, m) => acc + (m?.cents ?? 0), 0));
  }

  get reais(): number {
    return this.cents / 100;
  }

  add(other: Money): Money {
    return new Money(this.cents + other.cents);
  }

  /** Subtração saturada em zero (saldo nunca fica negativo). */
  minusFloorZero(other: Money): Money {
    return new Money(Math.max(0, this.cents - other.cents));
  }

  multiply(factor: number): Money {
    if (!Number.isFinite(factor) || factor < 0) throw new DomainError('Fator inválido.');
    return new Money(Math.round(this.cents * factor));
  }

  equals(other: Money | null | undefined): boolean {
    return !!other && other.cents === this.cents;
  }

  format(): string {
    return this.reais.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
}
