import { prisma } from "@/src/lib/prisma";
import { DashboardView } from "../components/DashboardView";
import type { DashboardData } from "../types/dashboard";

export async function DashboardPage() {
  const [bookings, inquiries, transactions] = await Promise.all([
    prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        serviceType: true,
        customerName: true,
        phone: true,
        eventDate: true,
        details: true,
        status: true,
        proofName: true,
        proofSize: true,
        createdAt: true,
      },
    }),
    prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        phone: true,
        serviceType: true,
        eventDate: true,
        details: true,
        status: true,
        unlockedAt: true,
        unlockToken: true,
        createdAt: true,
      },
    }),
    prisma.transaction.findMany({
      orderBy: { occurredAt: "desc" },
      select: {
        id: true,
        type: true,
        status: true,
        amount: true,
        description: true,
        occurredAt: true,
        createdAt: true,
      },
    }),
  ]);

  const data: DashboardData = {
    bookings: bookings.map((booking) => ({
      ...booking,
      eventDate: booking.eventDate.toISOString(),
      details: booking.details as Record<string, string>,
      createdAt: booking.createdAt.toISOString(),
    })),
    inquiries: inquiries.map((inquiry) => ({
      ...inquiry,
      eventDate: inquiry.eventDate.toISOString(),
      details: inquiry.details as Record<string, string>,
      createdAt: inquiry.createdAt.toISOString(),
      unlockedAt: inquiry.unlockedAt?.toISOString() ?? null,
      unlockToken: inquiry.unlockToken,
    })),
    transactions: transactions.map((transaction) => ({
      id: transaction.id,
      type: transaction.type,
      status: transaction.status,
      amount: transaction.amount.toString(),
      description: transaction.description,
      occurredAt: transaction.occurredAt.toISOString(),
      createdAt: transaction.createdAt.toISOString(),
    })),
  };

  return <DashboardView data={data} />;
}
