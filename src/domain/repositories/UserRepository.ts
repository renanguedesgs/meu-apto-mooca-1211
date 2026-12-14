import type { User } from '../entities/User';
import type { Email } from '../value-objects/Email';

export interface UserRepository {
  findByEmail(email: Email): Promise<User | null>;
  findById(id: string): Promise<User | null>;
}
