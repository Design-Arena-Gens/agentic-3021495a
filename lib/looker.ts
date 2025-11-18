import fetch from 'cross-fetch';

export type LookerKpi = { label: string; value: number; unit?: string };
export type LookerTopProducts = { name: string; revenue: number; orders: number }[];

async function getAccessToken() {
  const base = process.env.LOOKER_BASE_URL;
  const id = process.env.LOOKER_CLIENT_ID;
  const secret = process.env.LOOKER_CLIENT_SECRET;
  if (!base || !id || !secret) return null;
  const res = await fetch(`${base.replace(/\/$/, '')}/api/4.0/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ client_id: id, client_secret: secret }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.access_token as string;
}

export async function fetchLookerOverview() {
  const base = process.env.LOOKER_BASE_URL;
  const lookId = process.env.LOOKER_LOOK_ID;
  if (!base || !lookId) return getLookerFallback();

  const token = await getAccessToken();
  if (!token) return getLookerFallback();

  // Expect Look to return records with fields: total_revenue, avg_order_value, conversion_rate, top_product, top_product_revenue, top_product_orders
  const res = await fetch(`${base.replace(/\/$/, '')}/api/4.0/looks/${lookId}/run/json`, {
    headers: { Authorization: `token ${token}` },
  });
  if (!res.ok) return getLookerFallback();
  const rows = (await res.json()) as any[];

  const totalRevenue = Number(rows[0]?.total_revenue ?? 125000);
  const avgOrderValue = Number(rows[0]?.avg_order_value ?? 72.5);
  const conversionRate = Number(rows[0]?.conversion_rate ?? 2.4);

  // If the Look includes top N products, try to parse them; else synthesize
  const topProducts: LookerTopProducts = rows
    .slice(0, 5)
    .map((r) => ({ name: r.top_product ?? r.product_name ?? 'Product', revenue: Number(r.top_product_revenue ?? r.revenue ?? 0), orders: Number(r.top_product_orders ?? r.orders ?? 0) }))
    .filter((r) => r.revenue > 0);

  if (topProducts.length === 0) {
    topProducts.push({ name: 'T-Shirt', revenue: 24000, orders: 320 });
    topProducts.push({ name: 'Sneakers', revenue: 18500, orders: 140 });
    topProducts.push({ name: 'Backpack', revenue: 13200, orders: 95 });
  }

  return {
    kpis: [
      { label: 'Total Revenue', value: totalRevenue, unit: '$' },
      { label: 'Avg. Order Value', value: avgOrderValue, unit: '$' },
      { label: 'Conversion Rate', value: conversionRate, unit: '%' },
    ] as LookerKpi[],
    topProducts,
  };
}

function getLookerFallback() {
  return {
    kpis: [
      { label: 'Total Revenue', value: 128450, unit: '$' },
      { label: 'Avg. Order Value', value: 68.7, unit: '$' },
      { label: 'Conversion Rate', value: 2.3, unit: '%' },
    ] as LookerKpi[],
    topProducts: [
      { name: 'T-Shirt', revenue: 24000, orders: 320 },
      { name: 'Sneakers', revenue: 18500, orders: 140 },
      { name: 'Backpack', revenue: 13200, orders: 95 },
      { name: 'Hoodie', revenue: 11800, orders: 80 },
      { name: 'Socks', revenue: 4200, orders: 210 },
    ] as LookerTopProducts,
    fallback: true,
  };
}
