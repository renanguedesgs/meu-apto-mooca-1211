import { PurchaseStatus, type PurchaseStatus as Status } from '../enums/PurchaseStatus';
import { DomainError } from '../shared/DomainError';
import { Money } from '../value-objects/Money';
import { PurchaseSubItem } from './PurchaseSubItem';
import { Quote } from './Quote';

/**
 * De onde vem o valor "Orçado" do item:
 * - quotes  → orçamento escolhido; se nenhum foi escolhido, o menor orçamento recebido (padrão)
 * - auto    → Σ sub-itens com preço (e "Já pago" = Σ sub-itens comprados)
 * - manual  → digitado pelo usuário (comportamento do protótipo)
 */
export type AmountMode = 'quotes' | 'auto' | 'manual';

export const AMOUNT_MODES: readonly AmountMode[] = ['quotes', 'auto', 'manual'];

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
  purchaseDate: string; // yyyy-mm-dd ou ''
  note: string;
  source: string;
  amountMode: AmountMode;
  subItems: PurchaseSubItem[];
  quotes: Quote[];
  position: number;
  updatedAt: Date | null;
}

const MAX_CHILDREN = 100;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function assertQuantity(value: number | null, label: string, field: string): void {
  if (value === null) return;
  if (!Number.isFinite(value) || value < 0) {
    throw new DomainError(`${label} deve ser um número positivo.`, field);
  }
}

/**
 * Agregado raiz: um item ou lote de compra da reforma, com seus orçamentos e sub-itens (links).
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
    if (props.subItems.length > MAX_CHILDREN) throw new DomainError(`Máximo de ${MAX_CHILDREN} links por item.`, 'subItems');
    if (props.quotes.length > MAX_CHILDREN) throw new DomainError(`Máximo de ${MAX_CHILDREN} orçamentos por item.`, 'quotes');
    if (props.amountMode === 'auto' && props.subItems.length === 0) {
      throw new DomainError('Para somar os sub-itens, adicione pelo menos um link com preço.', 'amountMode');
    }
    if (props.quotes.filter((q) => q.isSelected).length > 1) {
      throw new DomainError('Apenas um orçamento pode ser o escolhido.', 'quotes');
    }
    props.subItems = props.subItems.map((s, i) => s.withPosition(i));
    props.quotes = props.quotes.map((q, i) => q.withPosition(i));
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

  /** Deriva "Orçado" (e, no modo auto, "Já pago"; no modo quotes, o fornecedor) da fonte escolhida. */
  private static applyAmountMode(props: BudgetItemProps): BudgetItemProps {
    if (props.amountMode === 'auto') {
      const priced = props.subItems.filter((s) => s.total !== null);
      const boughtPriced = priced.filter((s) => s.isBought);
      return {
        ...props,
        quote: priced.length ? Money.sum(priced.map((s) => s.total)) : null,
        paid: boughtPriced.length ? Money.sum(boughtPriced.map((s) => s.total)) : null,
      };
    }
    if (props.amountMode === 'quotes') {
      const reference = props.quotes.find((q) => q.isSelected) ?? Quote.cheapest(props.quotes);
      const selected = props.quotes.find((q) => q.isSelected);
      return {
        ...props,
        quote: reference ? reference.amount : null,
        vendor: selected ? selected.vendor : props.vendor,
      };
    }
    return props;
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
  get quotes(): readonly Quote[] { return this.props.quotes; }
  get position() { return this.props.position; }
  get updatedAt() { return this.props.updatedAt; }

  get isActive(): boolean {
    return this.props.status !== PurchaseStatus.NotApplicable;
  }

  get selectedQuote(): Quote | null {
    return this.props.quotes.find((q) => q.isSelected) ?? null;
  }

  /** Saldo a pagar do item: max(0, orçado − pago). null quando não há orçamento. */
  get remaining(): Money | null {
    return this.props.quote ? this.props.quote.minusFloorZero(this.props.paid ?? Money.zero()) : null;
  }

  get subItemsBoughtCount(): number {
    return this.props.subItems.filter((s) => s.isBought).length;
  }

  /* ── Comportamentos do agregado ───────────────────────────────────────── */

  private with(patch: Partial<BudgetItemProps>): BudgetItem {
    return BudgetItem.create({ ...this.props, ...patch, updatedAt: new Date() });
  }

  /** Atualiza os dados do item preservando orçamentos e links. */
  updateDetails(
    patch: Omit<BudgetItemProps, 'id' | 'subItems' | 'quotes' | 'position' | 'updatedAt'>,
  ): BudgetItem {
    return this.with(patch);
  }

  /**
   * Adiciona um orçamento. Se o item ainda estava "A confirmar" ou "Falta comprar",
   * passa automaticamente para "Cotado".
   */
  addQuote(quote: Quote): BudgetItem {
    const status =
      this.props.status === PurchaseStatus.ToConfirm || this.props.status === PurchaseStatus.ToBuy
        ? PurchaseStatus.Quoted
        : this.props.status;
    const quotes = quote.isSelected ? this.props.quotes.map((q) => q.withSelected(false)) : this.props.quotes;
    return this.with({ quotes: [...quotes, quote], status });
  }

  replaceQuote(quote: Quote): BudgetItem {
    this.assertHasQuote(quote.id);
    const quotes = this.props.quotes.map((q) =>
      q.id === quote.id ? quote : quote.isSelected ? q.withSelected(false) : q,
    );
    return this.with({ quotes });
  }

  removeQuote(quoteId: string): BudgetItem {
    this.assertHasQuote(quoteId);
    return this.with({ quotes: this.props.quotes.filter((q) => q.id !== quoteId) });
  }

  /** Escolhe um orçamento (ou nenhum, com null). O valor orçado e o fornecedor passam a ser os dele. */
  selectQuote(quoteId: string | null): BudgetItem {
    if (quoteId !== null) this.assertHasQuote(quoteId);
    const quotes = this.props.quotes.map((q) => q.withSelected(q.id === quoteId));
    return this.with({ quotes, amountMode: quoteId !== null ? 'quotes' : this.props.amountMode });
  }

  addSubItem(subItem: PurchaseSubItem): BudgetItem {
    return this.with({ subItems: [...this.props.subItems, subItem] });
  }

  replaceSubItem(subItem: PurchaseSubItem): BudgetItem {
    this.assertHasSubItem(subItem.id);
    return this.with({ subItems: this.props.subItems.map((s) => (s.id === subItem.id ? subItem : s)) });
  }

  removeSubItem(subItemId: string): BudgetItem {
    this.assertHasSubItem(subItemId);
    const subItems = this.props.subItems.filter((s) => s.id !== subItemId);
    const amountMode = this.props.amountMode === 'auto' && subItems.length === 0 ? 'quotes' : this.props.amountMode;
    return this.with({ subItems, amountMode });
  }

  /** Marca/desmarca um sub-item como comprado, recalculando valores no modo automático. */
  toggleSubItemBought(subItemId: string, isBought: boolean): BudgetItem {
    this.assertHasSubItem(subItemId);
    return BudgetItem.restore({
      ...this.props,
      updatedAt: new Date(),
      subItems: this.props.subItems.map((s) => (s.id === subItemId ? s.withBought(isBought) : s)),
    });
  }

  private assertHasQuote(id: string): void {
    if (!this.props.quotes.some((q) => q.id === id)) throw new DomainError('Orçamento não encontrado.');
  }

  private assertHasSubItem(id: string): void {
    if (!this.props.subItems.some((s) => s.id === id)) throw new DomainError('Sub-item não encontrado.');
  }

  toProps(): BudgetItemProps {
    return { ...this.props, subItems: [...this.props.subItems], quotes: [...this.props.quotes] };
  }
}
