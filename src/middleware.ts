import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/infrastructure/auth/sessionToken';

/**
 * Primeira barreira (Edge): sem cookie de sessão válido → /login.
 * As páginas e Server Actions revalidam a sessão no servidor (defesa em profundidade).
 */
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  // A página de login decide sozinha (com validação no banco) se redireciona um usuário já logado.
  if (pathname === '/login') return NextResponse.next();

  const session = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value, process.env.SESSION_SECRET);

  if (!session) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
    }
    const url = new URL('/login', req.url);
    if (pathname !== '/') url.searchParams.set('next', pathname + search);
    const res = NextResponse.redirect(url);
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|icon.svg|favicon.ico|robots.txt).*)'],
};
