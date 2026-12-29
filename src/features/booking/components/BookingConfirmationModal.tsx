"use client";

interface BookingConfirmationModalProps {
  open: boolean;
  invoiceName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function BookingConfirmationModal({
  open,
  invoiceName,
  onConfirm,
  onCancel,
}: BookingConfirmationModalProps) {
  if (!open) return null;

  return (
    <div className="booking-modal-backdrop" role="presentation">
      <section
        className="booking-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
      >
        <span className="booking-modal-eyebrow">Langkah terakhir</span>
        <h2 id="booking-modal-title">Lampirkan invoice sebelum mengirim.</h2>
        <p>
          Invoice <strong>{invoiceName}</strong> telah otomatis diunduh.
          Setelah WhatsApp terbuka, lampirkan invoice PDF dan bukti pembayaran DP
          ke chat Amora Galeri agar pesanan dapat diproses.
        </p>
        <div className="booking-modal-checklist">
          <span>01 — Lampirkan invoice PDF</span>
          <span>02 — Lampirkan bukti pembayaran DP</span>
          <span>03 — Kirim pesan dan file</span>
        </div>
        <div className="booking-modal-actions">
          <button type="button" onClick={onCancel}>
            Nanti saja
          </button>
          <button type="button" onClick={onConfirm}>
            Buka WhatsApp
          </button>
        </div>
      </section>
    </div>
  );
}
