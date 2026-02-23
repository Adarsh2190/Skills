import { NextResponse } from 'next/server';
import { getPrisma } from '@/lib/prisma';
import { getRedis } from '@/lib/redis';

export async function GET() {
  const checks = {
    backend: 'ok' as const,
    database: 'unknown' as 'ok' | 'error' | 'unknown',
    redis: 'unknown' as 'ok' | 'error' | 'unknown',
  };

  const prisma = getPrisma();
  const redis = getRedis();

  try {
    if (prisma) {
      await prisma.$queryRaw`SELECT 1`;
      checks.database = 'ok';
    }
  } catch {
    checks.database = 'error';
  }

  try {
    if (redis) {
      await redis.ping();
      checks.redis = 'ok';
    }
  } catch {
    checks.redis = 'error';
  }

  const allHealthy =
    checks.backend === 'ok' &&
    checks.database === 'ok' &&
    checks.redis === 'ok';

  const message = allHealthy
    ? 'All systems operational'
    : 'Some services are degraded. Check database and Redis.';

  return NextResponse.json(
    {
      status: allHealthy ? 'ok' : 'degraded',
      message,
      checks,
    },
    { status: allHealthy ? 200 : 500 },
  );
}

