export function KpiCard({ label, value, caption }: { label: string; value: string; caption?: string }) {
  return (
    <div className="kpi">
      <div className="label">{label}</div>
      <div className="value">{value}</div>
      {caption ? <div className="label">{caption}</div> : null}
    </div>
  );
}
