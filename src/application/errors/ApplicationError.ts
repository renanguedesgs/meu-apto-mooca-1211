export class ApplicationError extends Error {
  constructor(
    message: string,
    public readonly code: 'NOT_FOUND' | 'INVALID_CREDENTIALS' | 'VALIDATION' | 'UNAUTHORIZED' | 'INVALID_BACKUP',
    public readonly field?: string,
  ) {
    super(message);
    this.name = 'ApplicationError';
  }
}
