import type { Sql } from 'postgres';
import { Email, User, type UserRepository } from '@/domain';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
}

const toDomain = (r: UserRow) =>
  User.restore({ id: r.id, name: r.name, email: Email.create(r.email), passwordHash: r.password_hash });

export class PgUserRepository implements UserRepository {
  constructor(private readonly sql: Sql) {}

  async findByEmail(email: Email): Promise<User | null> {
    const [row] = await this.sql<UserRow[]>`
      select id::text as id, name, email, password_hash from app_users where email = ${email.value}`;
    return row ? toDomain(row) : null;
  }

  async findById(id: string): Promise<User | null> {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    const [row] = await this.sql<UserRow[]>`
      select id::text as id, name, email, password_hash from app_users where id = ${id}`;
    return row ? toDomain(row) : null;
  }
}
