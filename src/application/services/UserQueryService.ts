import type { UserRepository } from '@/domain';
import type { UserDTO } from '../dto/UserDTO';
import { userToDTO } from '../mappers/userMapper';

export class UserQueryService {
  constructor(private readonly users: UserRepository) {}

  async findById(id: string): Promise<UserDTO | null> {
    const u = await this.users.findById(id);
    return u ? userToDTO(u) : null;
  }
}
