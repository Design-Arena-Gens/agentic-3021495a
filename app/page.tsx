"use client";
import useSWR from 'swr';
import { LineChartCard, PieChartCard, Card } from '../components/ChartCard';
import { KpiCard } from '../components/KpiCard';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function DashboardPage() {
  const { data, isLoading } = useSWR('/api/dashboard', fetcher, { refreshInterval: 60_000 });

  const ga4 = data?.data?.ga4;
  const looker = data?.data?.looker;

  const lineData = {
    labels: ga4?.timeseries?.map((p: any) => p.date) ?? [],
    datasets: [
      {
        label: 'Sessions',
        data: ga4?.timeseries?.map((p: any) => p.sessions) ?? [],
        fill: true,
        borderColor: '#22d3ee',
        backgroundColor: 'rgba(34,211,238,0.15)',
        tension: 0.35,
      },
      {
        label: 'Active Users',
        data: ga4?.timeseries?.map((p: any) => p.activeUsers) ?? [],
        borderColor: '#a78bfa',
        backgroundColor: 'rgba(167,139,250,0.15)',
        tension: 0.35,
      },
    ],
  };

  const pieData = {
    labels: ga4?.channels?.map((c: any) => c.channel) ?? [],
    datasets: [
      {
        label: 'Sessions',
        data: ga4?.channels?.map((c: any) => c.sessions) ?? [],
        backgroundColor: ['#22d3ee', '#a78bfa', '#34d399', '#fbbf24', '#f472b6', '#60a5fa', '#f87171', '#fde047'],
        borderColor: '#0f172a',
      },
    ],
  };

  const kpis = looker?.kpis ?? [];
  const topProducts = looker?.topProducts ?? [];

  return (
    <div className={isLoading ? 'loading' : ''}>
      <div className="kpis">
        <KpiCard label="Sessions (30d)" value={(ga4?.totals?.sessions ?? 0).toLocaleString()} />
        <KpiCard label="Active Users (30d)" value={(ga4?.totals?.activeUsers ?? 0).toLocaleString()} />
        <KpiCard label={kpis[0]?.label ?? 'Total Revenue'} value={`${kpis[0]?.unit ?? '$'}${(kpis[0]?.value ?? 0).toLocaleString()}`} />
        <KpiCard label={kpis[2]?.label ?? 'Conversion Rate'} value={`${(kpis[2]?.value ?? 0).toFixed(2)}${kpis[2]?.unit ?? '%'}`} />
      </div>

      <div style={{ height: 16 }} />

      <div className="grid">
        <div style={{ gridColumn: 'span 8' }}>
          <LineChartCard title="Traffic Overview (GA4)" data={lineData} height={320} />
        </div>
        <div style={{ gridColumn: 'span 4' }}>
          <PieChartCard title="Sessions by Channel (GA4)" data={pieData} height={320} />
        </div>
      </div>

      <div style={{ height: 16 }} />

      <div className="grid">
        <div style={{ gridColumn: 'span 12' }}>
          <Card>
            <h3>Top Products (Looker)</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Revenue</th>
                  <th>Orders</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p: any, i: number) => (
                  <tr key={`${p.name}-${i}`}>
                    <td>{p.name}</td>
                    <td>${p.revenue.toLocaleString()}</td>
                    <td><span className="badge">{p.orders}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </div>
    </div>
  );
}
