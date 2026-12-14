import 'server-only';
import { ApplicationError, type ActionResult, type UserDTO } from '@/application';
import { getCurrentUser } from '@/infrastructure/auth/session';

/**
 * Envolve toda Server Action: exige sessão válida e converte erros em ActionResult
 * (mensagens de negócio vão para a tela; erros inesperados são logados e mascarados).
 */
export async function runAuthed<T>(fn: (user: UserDTO) => Promise<T>): Promise<ActionResult<T>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: 'Sua sessão expirou. Entre novamente.' };
  try {
    return { ok: true, data: await fn(user) };
  } catch (e) {
    if (e instanceof ApplicationError) return { ok: false, error: e.message, field: e.field };
    console.error('[action]', e);
    return { ok: false, error: 'Não foi possível concluir a operação. Tente novamente.' };
  }
}
