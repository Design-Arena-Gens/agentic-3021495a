"use client";
import { ReactNode } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Pie } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

export function LineChartCard({ title, data, height = 260 }: { title: string; data: { labels: string[]; datasets: any[] }; height?: number }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      <Line height={height} data={data} options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { ticks: { color: '#9ca3af' } }, y: { ticks: { color: '#9ca3af' }, grid: { color: '#1f2937' } } }
      }} />
    </section>
  );
}

export function PieChartCard({ title, data, height = 260 }: { title: string; data: { labels: string[]; datasets: any[] }; height?: number }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      <Pie height={height} data={data} options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1' } } }
      }} />
    </section>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <section className="card">{children}</section>;
}
