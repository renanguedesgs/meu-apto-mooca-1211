import { DomainError } from '../shared/DomainError';
import { Money } from '../value-objects/Money';
import type { Url } from '../value-objects/Url';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface QuoteProps {
  id: string;
  /** Fornecedor / loja / profissional que passou o orçamento. */
  vendor: string;
  /** Telefone, WhatsApp ou e-mail. */
  contact: string;
  url: Url | null;
  /** Valor TOTAL do orçamento. */
  amount: Money;
  shippingIncluded: boolean;
  installationIncluded: boolean;
  /** Prazo de entrega/execução em dias. */
  leadTimeDays: number | null;
  /** Condição de pagamento (ex.: "à vista no PIX", "10x sem juros"). */
  paymentTerms: string;
  /** yyyy-mm-dd ou '' */
  validUntil: string;
  /** yyyy-mm-dd ou '' */
  receivedAt: string;
  notes: string;
  isSelected: boolean;
  position: number;
}

/**
 * Um orçamento recebido para um item de compra. Um item pode ter vários; no máximo um é o escolhido.
 */
export class Quote {
  private constructor(private readonly props: QuoteProps) {}

  static create(input: QuoteProps): Quote {
    const props: QuoteProps = {
      ...input,
      vendor: input.vendor.trim(),
      contact: input.contact.trim(),
      paymentTerms: input.paymentTerms.trim(),
      notes: input.notes.trim(),
      validUntil: input.validUntil.trim(),
      receivedAt: input.receivedAt.trim(),
    };
    if (!props.vendor) throw new DomainError('Informe o fornecedor do orçamento.', 'vendor');
    if (props.vendor.length > 120) throw new DomainError('Nome do fornecedor muito longo.', 'vendor');
    if (props.leadTimeDays !== null && (!Number.isInteger(props.leadTimeDays) || props.leadTimeDays < 0 || props.leadTimeDays > 3650)) {
      throw new DomainError('Prazo inválido. Informe o número de dias.', 'leadTimeDays');
    }
    if (props.validUntil && !DATE_RE.test(props.validUntil)) throw new DomainError('Validade inválida.', 'validUntil');
    if (props.receivedAt && !DATE_RE.test(props.receivedAt)) throw new DomainError('Data de recebimento inválida.', 'receivedAt');
    return new Quote(props);
  }

  static restore(props: QuoteProps): Quote {
    return new Quote(props);
  }

  get id() { return this.props.id; }
  get vendor() { return this.props.vendor; }
  get contact() { return this.props.contact; }
  get url() { return this.props.url; }
  get amount() { return this.props.amount; }
  get shippingIncluded() { return this.props.shippingIncluded; }
  get installationIncluded() { return this.props.installationIncluded; }
  get leadTimeDays() { return this.props.leadTimeDays; }
  get paymentTerms() { return this.props.paymentTerms; }
  get validUntil() { return this.props.validUntil; }
  get receivedAt() { return this.props.receivedAt; }
  get notes() { return this.props.notes; }
  get isSelected() { return this.props.isSelected; }
  get position() { return this.props.position; }

  /** Dias até vencer a validade (negativo = vencido). null quando sem validade. */
  daysUntilExpiry(today: string): number | null {
    if (!this.props.validUntil) return null;
    const ms = Date.parse(`${this.props.validUntil}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`);
    return Math.round(ms / 86_400_000);
  }

  withSelected(isSelected: boolean): Quote {
    return new Quote({ ...this.props, isSelected });
  }

  withPosition(position: number): Quote {
    return new Quote({ ...this.props, position });
  }

  toProps(): QuoteProps {
    return { ...this.props };
  }

  static cheapest(quotes: readonly Quote[]): Quote | null {
    return quotes.reduce<Quote | null>((best, q) => (!best || q.amount.cents < best.amount.cents ? q : best), null);
  }

  static total(quotes: readonly Quote[]): Money {
    return Money.sum(quotes.map((q) => q.amount));
  }
}
