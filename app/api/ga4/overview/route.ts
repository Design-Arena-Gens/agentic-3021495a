import { NextResponse } from 'next/server';
import { fetchGa4Overview } from '../../../../lib/ga4';

export async function GET() {
  try {
    const propertyId = process.env.GA4_PROPERTY_ID || '';
    const data = await fetchGa4Overview(propertyId);
    return NextResponse.json({ ok: true, source: data.fallback ? 'fallback' : 'ga4', data });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'unknown_error' }, { status: 500 });
  }
}
