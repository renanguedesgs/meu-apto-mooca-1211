'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { importBackupAction } from '@/presentation/actions/backup.actions';

const MAX_BYTES = 4 * 1024 * 1024;

export function useDataView() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, startImport] = useTransition();

  const pickFile = () => inputRef.current?.click();

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    e.target.value = '';
    setSuccess(null);
    setError(null);
    if (!f) return;
    if (!f.name.toLowerCase().endsWith('.json')) {
      setError('Selecione um arquivo .json exportado por este sistema ou pelo protótipo.');
      return;
    }
    if (f.size > MAX_BYTES) {
      setError('Arquivo muito grande (máx. 4 MB).');
      return;
    }
    setFile(f);
  };

  const confirmImport = () => {
    if (!file) return;
    const fd = new FormData();
    fd.set('file', file);
    startImport(async () => {
      const res = await importBackupAction(fd);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setFile(null);
      setSuccess(`Backup importado: ${res.data.imported} itens, ${res.data.quotes} orçamentos e ${res.data.subItems} links.`);
      router.refresh();
    });
  };

  return {
    inputRef,
    pickFile,
    onFileChange,
    file,
    cancelImport: () => !pending && (setFile(null), setError(null)),
    confirmImport,
    pending,
    error,
    success,
  };
}
