import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { isApiError } from '@/services/api-error';
import { getSkillsAnalytics } from '@/services/skill-growth-service';

function parseUserId(sub: string) {
  const id = parseInt(sub, 10);
  if (Number.isNaN(id)) throw new Error('Invalid token');
  return id;
}

export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = parseUserId(user.sub);
    const analytics = await getSkillsAnalytics(userId);
    return NextResponse.json(analytics);
  } catch (error) {
    if (isApiError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
