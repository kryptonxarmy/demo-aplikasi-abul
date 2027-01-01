"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

interface TransactionBookingOption {
  id: string;
  customerName: string;
  serviceType: string;
}

export function TransactionForm({
  bookings,
}: {
  bookings: TransactionBookingOption[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [type, setType] = useState("OTHER");
  const requiresBooking = type !== "OTHER";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/admin/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: formData.get("type"),
          bookingId: formData.get("bookingId"),
          amount: formData.get("amount"),
          description: formData.get("description"),
          occurredAt: formData.get("occurredAt"),
        }),
      });
      const result = (await response.json()) as {
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          result.message || result.error || "Gagal menyimpan transaksi."
        );
      }

      form.reset();
      setType("OTHER");
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Gagal menyimpan transaksi."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="admin-panel admin-transaction-panel">
      <div className="admin-panel-heading">
        <div>
          <span>Payment records</span>
          <h2>Catat transaksi pembayaran</h2>
        </div>
      </div>
      <form className="admin-transaction-form" onSubmit={handleSubmit}>
        <label>
          Jenis
          <select
            name="type"
            value={type}
            onChange={(event) => setType(event.target.value)}
            required
          >
            <option value="DP">Down payment</option>
            <option value="REMAINING_PAYMENT">Pelunasan</option>
            <option value="REFUND">Refund</option>
            <option value="OTHER">Lainnya</option>
          </select>
        </label>
        <label>
          Booking
          <select name="bookingId" required={requiresBooking}>
            <option value="">Pilih booking</option>
            {bookings.map((booking) => (
              <option key={booking.id} value={booking.id}>
                {booking.customerName} · {booking.serviceType} · {booking.id}
              </option>
            ))}
          </select>
        </label>
        <label>
          Nominal (Rp)
          <input name="amount" type="number" min="0.01" step="0.01" required />
        </label>
        <label>
          Tanggal
          <input
            name="occurredAt"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            required
          />
        </label>
        <label className="admin-transaction-description">
          Keterangan
          <input name="description" type="text" placeholder="Contoh: DP booking" />
        </label>
        {error && <p className="admin-form-error" role="alert">{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? "Menyimpan..." : "Tambah transaksi"}
        </button>
      </form>
    </section>
  );
}
