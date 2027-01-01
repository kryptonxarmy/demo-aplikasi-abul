"use client";

import { useMemo, useState } from "react";
import type {
  BookingDashboardRecord,
  DashboardData,
  TransactionDashboardRecord,
} from "../types/dashboard";
import { AdminHeader } from "./AdminHeader";
import { BookingTable } from "./BookingTable";
import { InquiryTable } from "./InquiryTable";
import { TransactionForm } from "./TransactionForm";

type DashboardTab =
  | "main"
  | "graduation"
  | "engagement"
  | "pre-wedding"
  | "wedding"
  | "others"
  | "inquiries";

const tabs: Array<{ id: DashboardTab; label: string }> = [
  { id: "main", label: "Main dashboard" },
  { id: "graduation", label: "Graduation" },
  { id: "engagement", label: "Engagement" },
  { id: "pre-wedding", label: "Pre-wedding" },
  { id: "wedding", label: "Wedding" },
  { id: "others", label: "Others" },
  { id: "inquiries", label: "Tanya-tanya" },
];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function parseAmount(value: string): number {
  const normalized = value.replace(/[^\d.-]/g, "");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getBookingRevenue(bookings: BookingDashboardRecord[]): number {
  return bookings.reduce(
    (total, booking) =>
      total + parseAmount(booking.details.downPayment || "0"),
    0
  );
}

function getTabTitle(tab: DashboardTab): string {
  const tabConfig = tabs.find((item) => item.id === tab);
  return tabConfig?.label ?? "Dashboard";
}

function RevenueChart({
  bookings,
  transactions,
}: {
  bookings: BookingDashboardRecord[];
  transactions: TransactionDashboardRecord[];
}) {
  const chartData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const bookingTotal = bookings
        .filter((booking) => {
          const eventDate = new Date(booking.eventDate);
          return (
            `${eventDate.getFullYear()}-${eventDate.getMonth()}` === key
          );
        })
        .reduce(
          (total, booking) =>
            total + parseAmount(booking.details.downPayment || "0"),
          0
        );
      const transactionTotal = transactions
        .filter((transaction) => {
          const transactionDate = new Date(transaction.occurredAt);
          return (
            transaction.status === "VERIFIED" &&
            (transaction.type === "DP" ||
              transaction.type === "REMAINING_PAYMENT") &&
            `${transactionDate.getFullYear()}-${transactionDate.getMonth()}` ===
              key
          );
        })
        .reduce((total, transaction) => total + Number(transaction.amount), 0);

      return {
        label: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date),
        value: bookingTotal + transactionTotal,
      };
    });
  }, [bookings, transactions]);

  const maxValue = Math.max(...chartData.map((item) => item.value), 1);

  return (
    <section className="admin-panel admin-chart-panel">
      <div className="admin-panel-heading">
        <div>
          <span>Revenue trend</span>
          <h2>6 bulan terakhir</h2>
        </div>
      </div>
      <div className="admin-chart" aria-label="Grafik pendapatan">
        {chartData.map((item) => (
          <div className="admin-chart-column" key={item.label}>
            <span>{formatCurrency(item.value)}</span>
            <div
              style={{ height: `${Math.max((item.value / maxValue) * 100, 4)}%` }}
            />
            <strong>{item.label}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function CalendarView({ bookings }: { bookings: BookingDashboardRecord[] }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: 42 }, (_, index) => {
    const day = index - firstDay + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });
  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(now);

  function getEventCount(day: number): number {
    return bookings.filter((booking) => {
      const date = new Date(booking.eventDate);
      return (
        date.getFullYear() === year &&
        date.getMonth() === month &&
        date.getDate() === day
      );
    }).length;
  }

  return (
    <section className="admin-panel admin-calendar-panel">
      <div className="admin-panel-heading">
        <div>
          <span>Schedule</span>
          <h2>{monthLabel}</h2>
        </div>
      </div>
      <div className="admin-calendar">
        {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((day) => (
          <strong key={day}>{day}</strong>
        ))}
        {cells.map((day, index) => (
          <div key={index} className={day ? "active" : ""}>
            {day && (
              <>
                <span>{day}</span>
                {getEventCount(day) > 0 && (
                  <small>{getEventCount(day)} acara</small>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function TransactionList({
  transactions,
}: {
  transactions: TransactionDashboardRecord[];
}) {
  const typeLabels = {
    DP: "DP",
    REMAINING_PAYMENT: "PELUNASAN",
    REFUND: "REFUND",
    OTHER: "LAINNYA",
  } as const;

  return (
    <section className="admin-panel admin-transaction-list">
      <div className="admin-panel-heading">
        <div>
          <span>Payment activity</span>
          <h2>Transaksi terbaru</h2>
        </div>
      </div>
      {transactions.length === 0 ? (
        <p className="admin-empty">Belum ada transaksi tercatat.</p>
      ) : (
        <div className="admin-transaction-items">
          {transactions.slice(0, 8).map((transaction) => (
            <div key={transaction.id}>
              <span className={transaction.type === "REFUND" ? "out" : "in"}>
                {typeLabels[transaction.type]}
              </span>
              <div>
                <strong>{transaction.description || "Transaksi"}</strong>
                <small>
                  {new Intl.DateTimeFormat("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(transaction.occurredAt))}
                  {" · "}
                  {transaction.status}
                </small>
              </div>
              <strong>{formatCurrency(Number(transaction.amount))}</strong>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function DashboardView({ data }: { data: DashboardData }) {
  const [activeTab, setActiveTab] = useState<DashboardTab>("main");
  const bookingRevenue = getBookingRevenue(data.bookings);
  const cashIn = data.transactions
    .filter(
      (transaction) =>
        transaction.status === "VERIFIED" &&
        (transaction.type === "DP" ||
          transaction.type === "REMAINING_PAYMENT")
    )
    .reduce((total, transaction) => total + Number(transaction.amount), 0);
  const cashOut = data.transactions
    .filter(
      (transaction) =>
        transaction.status === "VERIFIED" && transaction.type === "REFUND"
    )
    .reduce((total, transaction) => total + Number(transaction.amount), 0);
  const pendingBookings = data.bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length;

  const filteredBookings =
    activeTab === "main" || activeTab === "inquiries"
      ? data.bookings
      : data.bookings.filter(
          (booking) => booking.serviceType === activeTab
        );

  return (
    <div className="admin-dashboard">
      <AdminHeader />
      <div className="admin-dashboard-layout">
        <aside className="admin-sidebar">
          <span>Workspace</span>
          <nav aria-label="Dashboard tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={activeTab === tab.id ? "active" : ""}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="admin-main">
          <div className="admin-title">
            <div>
              <span>Photographer dashboard</span>
              <h1>{getTabTitle(activeTab)}</h1>
            </div>
            <p>Data booking dan tanya-tanya tersinkronisasi langsung dari Neon.</p>
          </div>

          {activeTab === "main" ? (
            <>
              <div className="admin-metrics">
                <article>
                  <span>Total booking</span>
                  <strong>{data.bookings.length}</strong>
                  <small>{pendingBookings} menunggu konfirmasi</small>
                </article>
                <article>
                  <span>Down payment booking</span>
                  <strong>{formatCurrency(bookingRevenue)}</strong>
                  <small>Akumulasi nilai DP pada booking</small>
                </article>
                <article>
                  <span>Cash masuk</span>
                  <strong>{formatCurrency(cashIn)}</strong>
                  <small>{formatCurrency(cashIn - cashOut)} saldo tercatat</small>
                </article>
                <article>
                  <span>Tanya-tanya</span>
                  <strong>{data.inquiries.length}</strong>
                  <small>Permintaan informasi client</small>
                </article>
              </div>

              <div className="admin-overview-grid">
                <RevenueChart
                  bookings={data.bookings}
                  transactions={data.transactions}
                />
                <CalendarView bookings={data.bookings} />
              </div>

              <TransactionForm
                bookings={data.bookings.map((booking) => ({
                  id: booking.id,
                  customerName: booking.customerName,
                  serviceType: booking.serviceType,
                }))}
              />
              <TransactionList transactions={data.transactions} />
            </>
          ) : activeTab === "inquiries" ? (
            <InquiryTable records={data.inquiries} />
          ) : (
            <BookingTable
              records={filteredBookings}
              title={getTabTitle(activeTab)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
