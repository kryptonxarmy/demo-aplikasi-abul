import { ClientPageShell } from "@/src/components/ClientPageShell";
import { InquiryForm } from "../components/InquiryForm";

export function InquiryPage() {
  return (
    <ClientPageShell
      eyebrow="Tanya-tanya"
      title="Mulai percakapan dengan Amora Galeri."
      description="Berikan identitas singkat dan detail acara. Kami akan menyiapkan pesan pembuka yang siap dikirim."
      steps={[
        "Pilih layanan",
        "Ceritakan acara",
        "Kirim pertanyaan",
      ]}
    >
      <InquiryForm />
    </ClientPageShell>
  );
}
