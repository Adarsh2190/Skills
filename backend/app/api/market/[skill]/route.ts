import { NextResponse } from 'next/server';
import { isApiError } from '@/services/api-error';
import { getMarketSkillData } from '@/services/skill-growth-service';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ skill: string }> }
) {
  try {
    const { skill } = await params;
    const decoded = decodeURIComponent(skill);
    const market = await getMarketSkillData(decoded);
    return NextResponse.json({ market });
  } catch (error) {
    if (isApiError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: 'Failed to fetch market data' }, { status: 500 });
  }
}
