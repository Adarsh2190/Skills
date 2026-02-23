import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { isApiError } from '@/services/api-error';
import { createSkill, getSkills } from '@/services/skill-growth-service';

function getUserIdOrThrow(userSub: string) {
  const id = parseInt(userSub, 10);
  if (Number.isNaN(id)) throw new Error('Invalid token');
  return id;
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = getUserIdOrThrow(user.sub);
    const body = await request.json();
    const skill = await createSkill(userId, body);
    return NextResponse.json({ skill }, { status: 201 });
  } catch (error) {
    if (isApiError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: 'Failed to create skill' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = getUserIdOrThrow(user.sub);
    const skills = await getSkills(userId);
    return NextResponse.json({ skills });
  } catch (error) {
    if (isApiError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: 'Failed to fetch skills' }, { status: 500 });
  }
}
