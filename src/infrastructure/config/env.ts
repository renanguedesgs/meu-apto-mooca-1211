import 'server-only';
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL não configurada.'),
  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET precisa ter pelo menos 32 caracteres.'),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(20).default(5),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

/** Leitura preguiçosa: o build da Vercel não falha por falta de variáveis em tempo de compilação. */
export function getEnv(): Env {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Variáveis de ambiente inválidas — ${msg}`);
  }
  cached = parsed.data;
  return cached;
}
