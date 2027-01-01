import { redirect } from "next/navigation";
import { prisma } from "@/src/lib/prisma";

interface PricelistPageProps {
  params: Promise<{ token: string }>;
}

export const instant = false;

export default async function PricelistPage({ params }: PricelistPageProps) {
  const { token } = await params;
  const inquiry = await prisma.inquiry.findUnique({
    where: { unlockToken: token },
    select: {
      id: true,
      name: true,
      serviceType: true,
      unlockedAt: true,
      unlockExpiresAt: true,
    },
  });

  if (
    !inquiry?.unlockedAt ||
    (inquiry.unlockExpiresAt && inquiry.unlockExpiresAt <= new Date())
  ) {
    redirect("/pricelist");
  }

  const isGraduation = inquiry.serviceType === "graduation";
  const canvaUrl = isGraduation
    ? process.env.CANVA_PRICELIST_GRADUATION_URL ||
      process.env.CANVA_PRICELIST_URL ||
      "https://canva.link/4152r98vyiohoqy"
    : process.env.CANVA_PRICELIST_INTIMATE_URL ||
      process.env.CANVA_PRICELIST_URL ||
      "https://canva.link/pmqjldrcankvhox";
  const categoryLabel = isGraduation ? "Grads" : "Intimate";

  return (
    <main className="pricelist-page">
      <section className="pricelist-hero">
        <div className="pricelist-brand">AMORA <span>GALERI</span></div>
        <div className="pricelist-hero-copy">
          <span>Pricelist exclusive</span>
          <h1>Ciptakan momenmu dengan sentuhan Amora.</h1>
          <p>
            Pilih layanan yang paling sesuai untuk cerita dan momen spesial Anda.
            Halaman ini khusus untuk {inquiry.name}.
          </p>
        </div>
        <div className="pricelist-hero-note">
          <strong>Siap berdiskusi?</strong>
          <span>Hubungi Amora Galeri melalui WhatsApp untuk detail lebih lanjut.</span>
        </div>
      </section>

      <section className="pricelist-frame-card">
        <div className="pricelist-frame-heading">
          <div>
            <span>Public Canva pricelist — {categoryLabel}</span>
            <h2>Buka pricelist {categoryLabel} Amora Galeri</h2>
          </div>
          <span className="pricelist-live-badge">Public view</span>
        </div>
        <div className="pricelist-open-card">
          <span className="pricelist-open-icon" aria-hidden="true">
            AG
          </span>
          <div>
            <strong>Pricelist {categoryLabel} Amora Galeri</strong>
            <p>
              Temukan tawaran harga terbaik untuk momen spesialmu bersama Amora.
              Pricelist dapat dibuka penuh dan aman melalui tampilan publik resmi Canva.
            </p>
          </div>
          <a href={canvaUrl} target="_blank" rel="noreferrer">
            Buka Pricelist
          </a>
        </div>
      </section>

      <section className="pricelist-contact">
        <div>
          <span>Next step</span>
          <h2>Punya pertanyaan tentang paket?</h2>
        </div>
        <p>
          Sampaikan kebutuhan, tanggal acara, dan konsep yang Anda bayangkan.
          Tim Amora Galeri akan membantu memilih paket yang tepat.
        </p>
      </section>
    </main>
  );
}
