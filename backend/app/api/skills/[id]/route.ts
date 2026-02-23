import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { isApiError } from '@/services/api-error';
import { getSkillById } from '@/services/skill-growth-service';

function parseUserId(sub: string) {
  const id = parseInt(sub, 10);
  if (Number.isNaN(id)) throw new Error('Invalid token');
  return id;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = parseUserId(user.sub);
    const { id } = await params;
    const skillId = parseInt(id, 10);
    if (Number.isNaN(skillId)) {
      return NextResponse.json({ error: 'Invalid skill id' }, { status: 400 });
    }
    const result = await getSkillById(userId, skillId);
    return NextResponse.json(result);
  } catch (error) {
    if (isApiError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: 'Failed to fetch skill' }, { status: 500 });
  }
}
