import { DomainError } from '../shared/DomainError';
import { Money } from '../value-objects/Money';
import { Url } from '../value-objects/Url';

export interface PurchaseSubItemProps {
  id: string;
  name: string;
  url: Url;
  quantity: number;
  /** Preço unitário (opcional). O total da linha é quantidade × preço unitário. */
  unitPrice: Money | null;
  isBought: boolean;
  position: number;
}

/**
 * Item a comprar vinculado a um agrupamento de orçamento (ex.: "Dobradiça 35mm slow" + link da loja).
 */
export class PurchaseSubItem {
  private constructor(private readonly props: PurchaseSubItemProps) {}

  static create(props: PurchaseSubItemProps): PurchaseSubItem {
    const name = props.name.trim();
    if (!name) throw new DomainError('Informe o nome do sub-item.', 'subItems');
    if (name.length > 200) throw new DomainError('Nome do sub-item muito longo.', 'subItems');
    if (!Number.isFinite(props.quantity) || props.quantity <= 0) {
      throw new DomainError(`Quantidade inválida em "${name}". Use um número maior que zero.`, 'subItems');
    }
    return new PurchaseSubItem({ ...props, name });
  }

  /** Reidratação (banco/backup) — confia em dados já validados na escrita. */
  static restore(props: PurchaseSubItemProps): PurchaseSubItem {
    return new PurchaseSubItem(props);
  }

  get id() { return this.props.id; }
  get name() { return this.props.name; }
  get url() { return this.props.url; }
  get quantity() { return this.props.quantity; }
  get unitPrice() { return this.props.unitPrice; }
  get isBought() { return this.props.isBought; }
  get position() { return this.props.position; }

  /** Total da linha (quantidade × preço unitário) ou null se sem preço. */
  get total(): Money | null {
    return this.props.unitPrice ? this.props.unitPrice.multiply(this.props.quantity) : null;
  }

  withBought(isBought: boolean): PurchaseSubItem {
    return new PurchaseSubItem({ ...this.props, isBought });
  }

  withPosition(position: number): PurchaseSubItem {
    return new PurchaseSubItem({ ...this.props, position });
  }
}
