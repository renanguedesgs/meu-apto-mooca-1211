import { jwtVerify, SignJWT } from 'jose';

/**
 * Token de sessão assinado (JWT HS256). Sem dependências Node — roda no middleware (Edge) e no servidor.
 */
export const SESSION_COOKIE = 'mooca_session';
const ISSUER = 'mooca-1211';
const AUDIENCE = 'mooca-1211-web';

export interface SessionPayload {
  sub: string;
  name: string;
  email: string;
}

const keyOf = (secret: string) => new TextEncoder().encode(secret);

export async function signSessionToken(payload: SessionPayload, secret: string, ttlDays: number): Promise<string> {
  return new SignJWT({ name: payload.name, email: payload.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${ttlDays}d`)
    .sign(keyOf(secret));
}

export async function verifySessionToken(token: string | undefined, secret: string | undefined): Promise<SessionPayload | null> {
  if (!token || !secret || secret.length < 32) return null;
  try {
    const { payload } = await jwtVerify(token, keyOf(secret), {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ['HS256'],
    });
    if (typeof payload.sub !== 'string' || typeof payload.name !== 'string' || typeof payload.email !== 'string') {
      return null;
    }
    return { sub: payload.sub, name: payload.name, email: payload.email };
  } catch {
    return null;
  }
}
