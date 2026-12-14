import { DomainError, Email, type UserRepository } from '@/domain';
import type { UserDTO } from '../dto/UserDTO';
import { ApplicationError } from '../errors/ApplicationError';
import { userToDTO } from '../mappers/userMapper';
import type { PasswordHasher } from '../ports/PasswordHasher';

const GENERIC_ERROR = 'E-mail ou senha incorretos.';

export class LoginUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async execute(input: { email: string; password: string }): Promise<UserDTO> {
    let email: Email;
    try {
      email = Email.create(input.email);
    } catch (e) {
      if (e instanceof DomainError) throw new ApplicationError(e.message, 'VALIDATION', 'email');
      throw e;
    }
    if (!input.password || input.password.length > 200) {
      throw new ApplicationError('Informe sua senha.', 'VALIDATION', 'password');
    }

    const user = await this.users.findByEmail(email);
    // Sempre executa uma verificação de hash para não revelar, pelo tempo de resposta, se o e-mail existe.
    const ok = await this.hasher.verify(input.password, user?.passwordHash ?? this.hasher.dummyHash);
    if (!user || !ok) throw new ApplicationError(GENERIC_ERROR, 'INVALID_CREDENTIALS');
    return userToDTO(user);
  }
}
