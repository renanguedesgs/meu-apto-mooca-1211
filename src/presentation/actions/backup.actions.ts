'use server';

import { revalidatePath } from 'next/cache';
import { ApplicationError, MAX_BACKUP_BYTES, type ActionResult } from '@/application';
import { container } from '@/infrastructure/container';
import { runAuthed } from './runAction';

export async function importBackupAction(formData: FormData): Promise<ActionResult<{ imported: number; subItems: number; quotes: number }>> {
  const result = await runAuthed(async (user) => {
    const file = formData.get('file');
    if (!(file instanceof File) || file.size === 0) {
      throw new ApplicationError('Selecione um arquivo .json de backup.', 'VALIDATION');
    }
    if (file.size > MAX_BACKUP_BYTES) throw new ApplicationError('Arquivo muito grande (máx. 4 MB).', 'VALIDATION');
    return container.backup().importBackup(await file.text(), user.id);
  });
  if (result.ok) revalidatePath('/', 'layout');
  return result;
}
