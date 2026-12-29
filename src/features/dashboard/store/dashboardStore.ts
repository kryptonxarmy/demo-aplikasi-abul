import type { DashboardMetric } from "../types/dashboard";

export const initialDashboardMetrics: DashboardMetric[] = [
  { label: "Booking aktif", value: "0", trend: "Siap dihubungkan ke Prisma" },
  { label: "Pendapatan", value: "Rp0", trend: "Belum ada transaksi" },
  { label: "Tanya-tanya", value: "0", trend: "Menunggu data client" },
  { label: "Album", value: "0", trend: "Belum ada album" },
];
