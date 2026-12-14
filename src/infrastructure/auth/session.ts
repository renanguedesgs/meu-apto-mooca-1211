import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import type { UserDTO } from '@/application';
import { getEnv } from '../config/env';
import { container } from '../container';
import { SESSION_COOKIE, signSessionToken, verifySessionToken } from './sessionToken';

export async function createSession(user: UserDTO): Promise<void> {
  const env = getEnv();
  const token = await signSessionToken(
    { sub: user.id, name: user.name, email: user.email },
    env.SESSION_SECRET,
    env.SESSION_TTL_DAYS,
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/',
    maxAge: env.SESSION_TTL_DAYS * 24 * 60 * 60,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

/**
 * Usuário da sessão atual, revalidado no banco (um usuário removido perde o acesso imediatamente).
 * Memoizado por requisição.
 */
export const getCurrentUser = cache(async (): Promise<UserDTO | null> => {
  const jar = await cookies();
  const payload = await verifySessionToken(jar.get(SESSION_COOKIE)?.value, getEnv().SESSION_SECRET);
  if (!payload) return null;
  return container.userQuery().findById(payload.sub);
});

/** Para páginas: redireciona ao login. */
export async function requireUser(): Promise<UserDTO> {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return user;
}
