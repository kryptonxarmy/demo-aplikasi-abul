"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function TransactionForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
          amount: formData.get("amount"),
          description: formData.get("description"),
          occurredAt: formData.get("occurredAt"),
        }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(result.error || "Gagal menyimpan transaksi.");
      }

      form.reset();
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
          <span>Cash flow</span>
          <h2>Catat pemasukan atau pengeluaran</h2>
        </div>
      </div>
      <form className="admin-transaction-form" onSubmit={handleSubmit}>
        <label>
          Jenis
          <select name="type" required>
            <option value="in">Pemasukan</option>
            <option value="out">Pengeluaran</option>
          </select>
        </label>
        <label>
          Nominal (Rp)
          <input name="amount" type="number" min="1" required />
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
