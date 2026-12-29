"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { InquiryDashboardRecord } from "../types/dashboard";

interface InquiryTableProps {
  records: InquiryDashboardRecord[];
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function InquiryTable({ records }: InquiryTableProps) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState("");
  const [error, setError] = useState("");

  async function unlockInquiry(record: InquiryDashboardRecord) {
    setError("");
    setLoadingId(record.id);

    try {
      const response = await fetch(
        `/api/admin/inquiries/${record.id}/unlock`,
        { method: "POST" }
      );
      const result = (await response.json()) as {
        unlockToken?: string;
        error?: string;
      };

      if (!response.ok || !result.unlockToken) {
        throw new Error(result.error || "Gagal unlock client.");
      }

      router.refresh();
      sendWhatsApp(record, result.unlockToken);
    } catch (unlockError) {
      setError(
        unlockError instanceof Error
          ? unlockError.message
          : "Gagal unlock client."
      );
    } finally {
      setLoadingId("");
    }
  }

  function sendWhatsApp(record: InquiryDashboardRecord, token: string) {
    const pageUrl = `${window.location.origin}/pricelist/${token}`;
    const message = [
      "Halo Kakak.. Amora Galeri disini,",
      "Terimakasih sudah menghubungi kami. Untuk tanya-tanya harga/pricelist, kakak bisa lihat disini ya :",
      pageUrl,
      "",
      "Untuk pertanyaan lain bisa disampaikan detailnya, akan admin kami balas sesuai jam aktif kerja urut dari bawah.",
      "Terimakasih Perhatiannya, Yuk Ciptakan Momenmu dengan Amora!",
    ].join("\n");

    window.open(
      `https://wa.me/${normalizePhone(record.phone)}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <span>Inquiry records</span>
          <h2>Tanya-tanya client</h2>
        </div>
        <strong>{records.length} data</strong>
      </div>

      {error && <p className="admin-form-error" role="alert">{error}</p>}

      {records.length === 0 ? (
        <p className="admin-empty">Belum ada pertanyaan client.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Layanan</th>
                <th>Detail</th>
                <th>Tanggal</th>
                <th>Kontak</th>
                <th>Pricelist</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td><strong>{record.name}</strong></td>
                  <td><span className="admin-status">{record.serviceType}</span></td>
                  <td>
                    <strong>{record.details.university || record.details.event || "-"}</strong>
                    <small>{record.details.stage || record.details.domicile || "-"}</small>
                  </td>
                  <td><strong>{formatDate(record.eventDate)}</strong></td>
                  <td><strong>{record.phone}</strong></td>
                  <td>
                    {record.unlockedAt && record.unlockToken ? (
                      <button
                        type="button"
                        className="admin-action-button"
                        onClick={() => sendWhatsApp(record, record.unlockToken as string)}
                      >
                        Kirim WhatsApp
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="admin-action-button"
                        disabled={loadingId === record.id}
                        onClick={() => unlockInquiry(record)}
                      >
                        {loadingId === record.id ? "Memproses..." : "Unlock client"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
