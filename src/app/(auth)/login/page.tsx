import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/infrastructure/auth/session';
import { AuthLayout } from '@/presentation/components/shared/AuthLayout';
import { LoginForm } from '@/presentation/views/login/LoginForm';

export const metadata: Metadata = { title: 'Entrar' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getCurrentUser()) redirect('/');
  const { next } = await searchParams;
  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
  return (
    <AuthLayout>
      <LoginForm next={safeNext} />
    </AuthLayout>
  );
}
