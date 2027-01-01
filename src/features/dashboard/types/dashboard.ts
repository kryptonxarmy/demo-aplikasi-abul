export interface DashboardMetric {
  label: string;
  value: string;
  trend?: string;
}

export interface BookingDashboardRecord {
  id: string;
  serviceType: string;
  customerName: string;
  phone: string;
  eventDate: string;
  details: Record<string, string>;
  status: string;
  proofName: string | null;
  proofSize: number | null;
  createdAt: string;
}

export interface InquiryDashboardRecord {
  id: string;
  name: string;
  phone: string;
  serviceType: string;
  eventDate: string;
  details: Record<string, string>;
  status: string;
  unlockedAt: string | null;
  unlockToken: string | null;
  createdAt: string;
}

export interface TransactionDashboardRecord {
  id: string;
  type: "DP" | "REMAINING_PAYMENT" | "REFUND" | "OTHER";
  status: "PENDING" | "VERIFIED" | "REJECTED";
  amount: string;
  description: string | null;
  occurredAt: string;
  createdAt: string;
}

export interface DashboardData {
  bookings: BookingDashboardRecord[];
  inquiries: InquiryDashboardRecord[];
  transactions: TransactionDashboardRecord[];
}
