import { NextResponse } from 'next/server';
import { fetchLookerOverview } from '../../../../lib/looker';

export async function GET() {
  try {
    const data = await fetchLookerOverview();
    return NextResponse.json({ ok: true, source: (data as any).fallback ? 'fallback' : 'looker', data });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'unknown_error' }, { status: 500 });
  }
}
