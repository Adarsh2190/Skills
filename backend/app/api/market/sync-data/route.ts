import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { getPrisma } from '@/lib/prisma';
import { isApiError } from '@/services/api-error';
import { syncMarketData } from '@/services/skill-growth-service';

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

    const prisma = getPrisma();
    if (!prisma?.user) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    const dbUser = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
    if (!dbUser || dbUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const result = await syncMarketData();
    return NextResponse.json(result);
  } catch (error) {
    if (isApiError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: 'Failed to sync market data' }, { status: 500 });
  }
}
