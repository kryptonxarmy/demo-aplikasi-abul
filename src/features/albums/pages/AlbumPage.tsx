import { PageHeader } from "@/src/components/PageHeader";
import { albumLayouts } from "../assets/albumTemplates";
import { AlbumBuilder } from "../components/AlbumBuilder";

export function AlbumPage() {
  return (
    <div className="page-container">
      <PageHeader
        eyebrow="Album"
        title="Generator album kolase"
        description="Boilerplate untuk menggabungkan foto pre-wedding, wedding, engagement, atau graduation."
      />
      <section className="panel-card">
        <div className="feature-chip-list">
          {albumLayouts.map((layout) => (
            <span key={layout} className="feature-chip">
              {layout}
            </span>
          ))}
        </div>
      </section>
      <AlbumBuilder />
    </div>
  );
}
