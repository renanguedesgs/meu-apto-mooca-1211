/**
 * Erro de regra de negócio. Mensagens sempre em PT-BR, prontas para exibição.
 */
export class DomainError extends Error {
  constructor(
    message: string,
    public readonly field?: string,
  ) {
    super(message);
    this.name = 'DomainError';
  }
}
