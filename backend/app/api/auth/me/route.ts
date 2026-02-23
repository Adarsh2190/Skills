import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { isApiError } from '@/services/api-error';
import { getCurrentUserProfile } from '@/services/user-service';

export async function GET(request: Request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Valid token required.' },
        { status: 401 }
      );
    }

    const result = await getCurrentUserProfile(user.sub);
    return NextResponse.json(result);
  } catch (err) {
    if (isApiError(err)) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error('Me error:', err);
    return NextResponse.json({ error: 'Request failed' }, { status: 500 });
  }
}
