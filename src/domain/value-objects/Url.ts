import { DomainError } from '../shared/DomainError';

/**
 * URL absoluta http(s). Recusa javascript:, data: e afins para evitar XSS em links clicáveis.
 * Aceita "loja.com/produto" e completa com https://.
 */
export class Url {
  private constructor(public readonly value: string) {}

  static create(raw: string, field = 'url'): Url {
    let v = (raw ?? '').trim();
    if (!v) throw new DomainError('Informe o link do item.', field);
    if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = `https://${v}`;
    let parsed: URL;
    try {
      parsed = new URL(v);
    } catch {
      throw new DomainError('Link inválido. Use um endereço como https://loja.com/produto.', field);
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new DomainError('O link precisa começar com http:// ou https://.', field);
    }
    if (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost') {
      throw new DomainError('Link inválido: domínio incompleto.', field);
    }
    if (parsed.href.length > 2048) throw new DomainError('Link muito longo.', field);
    return new Url(parsed.href);
  }

  /** Domínio sem "www." — usado como rótulo curto do link. */
  get host(): string {
    return new URL(this.value).hostname.replace(/^www\./, '');
  }

  toString(): string {
    return this.value;
  }
}
