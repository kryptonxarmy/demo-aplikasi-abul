import { ClientPageShell } from "@/src/components/ClientPageShell";
import { BookingForm } from "../components/BookingForm";

export function BookingPage() {
  return (
    <ClientPageShell
      eyebrow="Booking layanan"
      title="Rencanakan momen Anda dengan lebih mudah."
      description="Isi detail layanan, tanggal, dan pembayaran. Sistem akan menyiapkan invoice dan konfirmasi WhatsApp untuk Anda."
      steps={[
        "Pilih layanan",
        "Lengkapi detail",
        "Konfirmasi via WhatsApp",
      ]}
    >
      <BookingForm />
    </ClientPageShell>
  );
}
