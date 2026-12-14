import type { Email } from '../value-objects/Email';

export interface UserProps {
  id: string;
  name: string;
  email: Email;
  /** Hash da senha. Nunca sai da camada de infraestrutura/aplicação. */
  passwordHash: string;
}

export class User {
  private constructor(private readonly props: UserProps) {}

  static restore(props: UserProps): User {
    return new User(props);
  }

  get id() { return this.props.id; }
  get name() { return this.props.name; }
  get email() { return this.props.email; }
  get passwordHash() { return this.props.passwordHash; }

  get firstName(): string {
    return this.props.name.split(/\s+/)[0] ?? this.props.name;
  }

  get initials(): string {
    const parts = this.props.name.trim().split(/\s+/);
    const first = parts[0]?.[0] ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? '' : '';
    return (first + last).toUpperCase();
  }
}
