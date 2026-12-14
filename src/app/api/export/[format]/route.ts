import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/infrastructure/auth/session';
import { container } from '@/infrastructure/container';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ format: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });

  const { format } = await params;
  if (format !== 'json' && format !== 'csv') {
    return NextResponse.json({ error: 'Formato inválido.' }, { status: 404 });
  }

  const backup = container.backup();
  const file = format === 'json' ? await backup.exportJson() : await backup.exportCsv();
  return new NextResponse(file.content, {
    headers: {
      'Content-Type': file.mimeType,
      'Content-Disposition': `attachment; filename="${file.filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
