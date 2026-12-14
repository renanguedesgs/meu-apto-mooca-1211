'use server';

import type { ActionResult } from '@/application';
import { container } from '@/infrastructure/container';
import { runAuthed } from './runAction';

/** Registra acesso a um ambiente (filtro, abertura ou edição de item). */
export async function recordAmbientAccessAction(ambient: string): Promise<ActionResult> {
  return runAuthed((user) => container.recentAmbients().record(user.id, String(ambient ?? '')));
}
