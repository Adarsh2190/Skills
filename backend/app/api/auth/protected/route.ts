import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';

/**
 * Demo protected route - requires valid JWT.
 * Use: GET /api/auth/protected with header: Authorization: Bearer <token>
 */
export async function GET(request: Request) {
  const user = await getAuthUser(request);
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized. Valid token required.' },
      { status: 401 }
    );
  }

  return NextResponse.json({
    message: 'Protected route works!',
    userId: user.sub,
    email: user.email,
  });
}
