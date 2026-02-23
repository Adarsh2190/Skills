import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { isApiError } from '@/services/api-error';
import { logSkillHours } from '@/services/skill-growth-service';

function parseUserId(sub: string) {
  const id = parseInt(sub, 10);
  if (Number.isNaN(id)) throw new Error('Invalid token');
  return id;
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = parseUserId(user.sub);
    const body = await request.json();
    const skill = await logSkillHours(userId, body);
    return NextResponse.json({ skill });
  } catch (error) {
    if (isApiError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: 'Failed to log skill hours' }, { status: 500 });
  }
}
