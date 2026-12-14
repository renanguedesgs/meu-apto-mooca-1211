'use server';

import { redirect } from 'next/navigation';
import { ApplicationError } from '@/application';
import { createSession, destroySession } from '@/infrastructure/auth/session';
import { container } from '@/infrastructure/container';

export interface LoginState {
  error: string | null;
  email: string;
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  const rawNext = String(formData.get('next') ?? '/');
  // Evita open redirect: só caminhos internos.
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';

  try {
    const user = await container.login().execute({ email, password });
    await createSession(user);
  } catch (e) {
    if (e instanceof ApplicationError) return { error: e.message, email };
    console.error('[login]', e);
    return { error: 'Não foi possível entrar agora. Tente novamente em instantes.', email };
  }
  redirect(next);
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect('/login');
}
