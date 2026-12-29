"use client";

import { useDashboardData } from "../hooks/useDashboardData";

export function DashboardSummary() {
  const { metrics } = useDashboardData();

  return (
    <div className="dashboard-grid">
      {metrics.map((metric) => (
        <article key={metric.label} className="dashboard-card">
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
          {metric.trend && <small>{metric.trend}</small>}
        </article>
      ))}
    </div>
  );
}
