import type { User } from '@/domain';
import type { UserDTO } from '../dto/UserDTO';

/** Nunca inclui o hash da senha. */
export function userToDTO(u: User): UserDTO {
  return { id: u.id, name: u.name, email: u.email.value, firstName: u.firstName, initials: u.initials };
}
