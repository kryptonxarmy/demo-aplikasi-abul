"use client";

import { useAlbumBuilder } from "../hooks/useAlbumBuilder";

export function AlbumBuilder() {
  const { albums } = useAlbumBuilder();

  return (
    <section className="panel-card">
      <h2>Album kolase</h2>
      {albums.length === 0 ? (
        <p className="muted-text">
          Tambahkan foto dan pilih layout kolase untuk membuat album.
        </p>
      ) : (
        <div className="album-grid">
          {albums.map((album) => (
            <article key={album.id} className="album-card">
              <strong>{album.title}</strong>
              <span>{album.type}</span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
