import { NextResponse } from 'next/server';
import { fetchGa4Overview } from '../../../lib/ga4';
import { fetchLookerOverview } from '../../../lib/looker';

export async function GET() {
  try {
    const [ga4, looker] = await Promise.all([
      fetchGa4Overview(process.env.GA4_PROPERTY_ID || ''),
      fetchLookerOverview(),
    ]);

    return NextResponse.json({ ok: true, data: { ga4, looker } });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'unknown_error' }, { status: 500 });
  }
}
