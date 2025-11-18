import { BetaAnalyticsDataClient } from '@google-analytics/data';

export type Ga4TimeseriesPoint = { date: string; sessions: number; activeUsers: number };
export type Ga4Channels = { channel: string; sessions: number }[];
export type Ga4Overview = {
  timeseries: Ga4TimeseriesPoint[];
  channels: Ga4Channels;
  totals: { sessions: number; activeUsers: number };
  fallback?: boolean;
};

function getGa4Client(): BetaAnalyticsDataClient | null {
  const json = process.env.GA4_SERVICE_ACCOUNT_JSON;
  if (!json) return null;
  try {
    const creds = JSON.parse(json);
    const client = new BetaAnalyticsDataClient({
      credentials: {
        client_email: creds.client_email,
        private_key: creds.private_key,
      },
    } as any);
    return client;
  } catch {
    return null;
  }
}

export async function fetchGa4Overview(propertyId: string): Promise<Ga4Overview> {
  const client = getGa4Client();
  if (!client || !propertyId) return getGa4Fallback();

  const [timeseriesResp] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: '30daysAgo', endDate: 'yesterday' }],
    dimensions: [{ name: 'date' }],
    metrics: [{ name: 'sessions' }, { name: 'activeUsers' }],
  } as any);

  const timeseries: Ga4TimeseriesPoint[] = (timeseriesResp.rows || []).map((r: any) => ({
    date: r.dimensionValues[0].value,
    sessions: Number(r.metricValues[0].value || 0),
    activeUsers: Number(r.metricValues[1].value || 0),
  }));

  const [channelsResp] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: '30daysAgo', endDate: 'yesterday' }],
    dimensions: [{ name: 'sessionDefaultChannelGroup' }],
    metrics: [{ name: 'sessions' }],
    orderBys: [{ desc: true, metric: { metricName: 'sessions' } }],
    limit: 8,
  } as any);

  const channels: Ga4Channels = (channelsResp.rows || []).map((r: any) => ({
    channel: r.dimensionValues[0].value,
    sessions: Number(r.metricValues[0].value || 0),
  }));

  const totalSessions = timeseries.reduce((a, b) => a + b.sessions, 0);
  const totalUsers = timeseries.reduce((a, b) => a + b.activeUsers, 0);

  return { timeseries, channels, totals: { sessions: totalSessions, activeUsers: totalUsers } };
}

function getGa4Fallback(): Ga4Overview {
  const days = 30;
  const today = new Date();
  const timeseries: Ga4TimeseriesPoint[] = Array.from({ length: days }).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (days - i));
    const base = 200 + Math.round(100 * Math.sin(i / 5));
    return { date: d.toISOString().slice(0, 10).replace(/-/g, ''), sessions: base + Math.round(Math.random() * 40 - 20), activeUsers: base * 2 + Math.round(Math.random() * 60 - 30) };
  });
  const channels = [
    { channel: 'Organic Search', sessions: 1800 },
    { channel: 'Paid Search', sessions: 1200 },
    { channel: 'Direct', sessions: 900 },
    { channel: 'Referral', sessions: 400 },
    { channel: 'Social', sessions: 350 },
  ];
  const totalSessions = timeseries.reduce((a, b) => a + b.sessions, 0);
  const totalUsers = timeseries.reduce((a, b) => a + b.activeUsers, 0);
  return { timeseries, channels, totals: { sessions: totalSessions, activeUsers: totalUsers }, fallback: true };
}
