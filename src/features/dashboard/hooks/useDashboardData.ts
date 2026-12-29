"use client";

import { useState } from "react";
import { initialDashboardMetrics } from "../store/dashboardStore";

export function useDashboardData() {
  const [metrics] = useState(initialDashboardMetrics);
  return { metrics };
}
