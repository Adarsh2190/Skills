import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { isApiError } from '@/services/api-error';
import { deleteCertification } from '@/services/skill-growth-service';

function parseUserId(sub: string) {
  const id = parseInt(sub, 10);
  if (Number.isNaN(id)) throw new Error('Invalid token');
  return id;
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = parseUserId(user.sub);
    const { id } = await params;
    const certId = parseInt(id, 10);
    if (Number.isNaN(certId)) {
      return NextResponse.json({ error: 'Invalid certification id' }, { status: 400 });
    }
    const result = await deleteCertification(userId, certId);
    return NextResponse.json(result);
  } catch (error) {
    if (isApiError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: 'Failed to delete certification' }, { status: 500 });
  }
}
