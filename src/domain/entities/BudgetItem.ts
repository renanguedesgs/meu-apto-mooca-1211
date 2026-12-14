import { PurchaseStatus, type PurchaseStatus as Status } from '../enums/PurchaseStatus';
import { DomainError } from '../shared/DomainError';
import { Money } from '../value-objects/Money';
import { PurchaseSubItem } from './PurchaseSubItem';

/**
 * manual → orçado/pago digitados pelo usuário (comportamento do protótipo).
 * auto   → orçado = Σ totais dos sub-itens com preço; pago = Σ totais dos sub-itens marcados como comprados.
 */
export type AmountMode = 'manual' | 'auto';

export interface BudgetItemProps {
  id: string;
  name: string;
  ambient: string;
  category: string;
  plannedQuantity: number | null;
  unit: string;
  boughtQuantity: number | null;
  status: Status;
  quote: Money | null;
  paid: Money | null;
  vendor: string;
  purchaseDate: string; // ISO yyyy-mm-dd ou ''
  note: string;
  source: string;
  amountMode: AmountMode;
  subItems: PurchaseSubItem[];
  position: number;
  updatedAt: Date | null;
}

const MAX_SUB_ITEMS = 100;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function assertQuantity(value: number | null, label: string, field: string): void {
  if (value === null) return;
  if (!Number.isFinite(value) || value < 0) {
    throw new DomainError(`${label} deve ser um número positivo.`, field);
  }
}

/**
 * Agregado raiz: um item ou lote de compra da reforma, com seus sub-itens (links de compra).
 */
export class BudgetItem {
  private constructor(private readonly props: BudgetItemProps) {}

  /** Criação/edição pelo usuário: aplica todas as invariantes de negócio. */
  static create(input: BudgetItemProps): BudgetItem {
    const props: BudgetItemProps = {
      ...input,
      name: input.name.trim(),
      ambient: input.ambient.trim(),
      category: input.category.trim(),
      unit: input.unit.trim(),
      vendor: input.vendor.trim(),
      note: input.note.trim(),
      source: input.source.trim(),
      purchaseDate: input.purchaseDate.trim(),
    };
    if (!props.name) throw new DomainError('Informe o nome do item.', 'name');
    if (!props.ambient) throw new DomainError('Informe o ambiente.', 'ambient');
    if (!props.category) throw new DomainError('Informe a categoria.', 'category');
    assertQuantity(props.plannedQuantity, 'Quantidade prevista', 'plannedQuantity');
    assertQuantity(props.boughtQuantity, 'Quantidade comprada', 'boughtQuantity');
    BudgetItem.assertBoughtNotAbovePlanned(props.plannedQuantity, props.boughtQuantity);
    if (props.purchaseDate && !DATE_RE.test(props.purchaseDate)) {
      throw new DomainError('Data da compra inválida.', 'purchaseDate');
    }
    if (props.subItems.length > MAX_SUB_ITEMS) {
      throw new DomainError(`Máximo de ${MAX_SUB_ITEMS} sub-itens por agrupamento.`, 'subItems');
    }
    if (props.amountMode === 'auto' && props.subItems.length === 0) {
      throw new DomainError('O modo automático exige pelo menos um sub-item. Use o modo manual.', 'amountMode');
    }
    props.subItems = props.subItems.map((s, i) => s.withPosition(i));
    return new BudgetItem(BudgetItem.applyAmountMode(props));
  }

  /** Reidratação a partir do banco ou de backup importado (sem reaplicar invariantes de edição). */
  static restore(props: BudgetItemProps): BudgetItem {
    return new BudgetItem(BudgetItem.applyAmountMode(props));
  }

  /** Regra do protótipo: quantidade comprada não pode exceder a prevista. */
  static assertBoughtNotAbovePlanned(planned: number | null, bought: number | null): void {
    if (planned !== null && bought !== null && bought > planned) {
      throw new DomainError(
        'Quantidade comprada maior que a prevista. Ajuste a previsão se necessário.',
        'boughtQuantity',
      );
    }
  }

  /** No modo automático, orçado/pago passam a ser derivados dos sub-itens. */
  private static applyAmountMode(props: BudgetItemProps): BudgetItemProps {
    if (props.amountMode !== 'auto') return props;
    const priced = props.subItems.filter((s) => s.total !== null);
    const boughtPriced = priced.filter((s) => s.isBought);
    return {
      ...props,
      quote: priced.length ? Money.sum(priced.map((s) => s.total)) : null,
      paid: boughtPriced.length ? Money.sum(boughtPriced.map((s) => s.total)) : null,
    };
  }

  get id() { return this.props.id; }
  get name() { return this.props.name; }
  get ambient() { return this.props.ambient; }
  get category() { return this.props.category; }
  get plannedQuantity() { return this.props.plannedQuantity; }
  get unit() { return this.props.unit; }
  get boughtQuantity() { return this.props.boughtQuantity; }
  get status() { return this.props.status; }
  get quote() { return this.props.quote; }
  get paid() { return this.props.paid; }
  get vendor() { return this.props.vendor; }
  get purchaseDate() { return this.props.purchaseDate; }
  get note() { return this.props.note; }
  get source() { return this.props.source; }
  get amountMode() { return this.props.amountMode; }
  get subItems(): readonly PurchaseSubItem[] { return this.props.subItems; }
  get position() { return this.props.position; }
  get updatedAt() { return this.props.updatedAt; }

  get isActive(): boolean {
    return this.props.status !== PurchaseStatus.NotApplicable;
  }

  /** Saldo a pagar do item: max(0, orçado − pago). null quando não há orçamento. */
  get remaining(): Money | null {
    return this.props.quote ? this.props.quote.minusFloorZero(this.props.paid ?? Money.zero()) : null;
  }

  get subItemsBoughtCount(): number {
    return this.props.subItems.filter((s) => s.isBought).length;
  }

  /** Marca/desmarca um sub-item como comprado, recalculando valores no modo automático. */
  toggleSubItemBought(subItemId: string, isBought: boolean): BudgetItem {
    if (!this.props.subItems.some((s) => s.id === subItemId)) {
      throw new DomainError('Sub-item não encontrado.');
    }
    return BudgetItem.restore({
      ...this.props,
      subItems: this.props.subItems.map((s) => (s.id === subItemId ? s.withBought(isBought) : s)),
    });
  }

  matches(query: string): boolean {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [
      this.props.name,
      this.props.ambient,
      this.props.category,
      this.props.vendor,
      this.props.note,
      ...this.props.subItems.map((s) => s.name),
    ]
      .join(' ')
      .toLowerCase()
      .includes(q);
  }

  toProps(): BudgetItemProps {
    return { ...this.props, subItems: [...this.props.subItems] };
  }
}
