import type { ReactNode } from "react";

export function DashboardLayout({ children }: { children: ReactNode }) {
  return <section className="dashboard-layout">{children}</section>;
}
