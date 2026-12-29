import type { ReactNode } from "react";

interface ClientPageShellProps {
  eyebrow: string;
  title: string;
  description: string;
  steps: readonly string[];
  children: ReactNode;
}

export function ClientPageShell({
  eyebrow,
  title,
  description,
  steps,
  children,
}: ClientPageShellProps) {
  return (
    <div className="client-page">
      <section className="client-hero">
        <div className="client-hero-copy">
          <span className="client-eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="client-process" aria-label="Alur pengiriman">
          {steps.map((step, index) => (
            <div className="client-process-step" key={step}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <p>{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="client-content">
        <div className="client-form-card">{children}</div>
        <aside className="client-aside">
          <span className="client-aside-label">Amora Galeri</span>
          <h2>Konfirmasi yang lebih cepat, tertata, dan jelas.</h2>
          <p>
            Data yang Anda isi akan disimpan aman dan diteruskan melalui WhatsApp
            dengan format yang sudah disiapkan.
          </p>
          <div className="client-aside-note">
            <strong>Privasi data</strong>
            <span>
              Bukti pembayaran dan invoice tetap tersimpan di browser perangkat Anda.
            </span>
          </div>
        </aside>
      </section>
    </div>
  );
}
