"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { DrivePhotoItem, DrivePhotosResponse } from "@/app/api/drive-photos/route";
import {
  DEMO_USERS,
  getInitialStoreState,
  loadGalleryState,
  saveGalleryState,
  type GalleryStoreState,
  type UserRole,
} from "./lib/galleryStorage";
import LightboxModal from "./components/LightboxModal";

export default function HomePage() {
  const [store, setStore] = useState<GalleryStoreState>(getInitialStoreState);
  const [hydrated, setHydrated] = useState(false);

  // Form FG setup
  const [titleInput, setTitleInput] = useState("");
  const [driveUrlInput, setDriveUrlInput] = useState("");
  const [copiedRole, setCopiedRole] = useState<UserRole | null>(null);
  const [statusBanner, setStatusBanner] = useState("");

  // Filter & preview
  const [searchQuery, setSearchQuery] = useState("");
  const [fgFilterClient, setFgFilterClient] = useState<"all" | "client1" | "client2">("all");
  const [selectedPhoto, setSelectedPhoto] = useState<DrivePhotoItem | null>(null);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [error, setError] = useState("");

  // Muat state awal dari localStorage + cek query ?role=client1 / client2 / fg
  useEffect(() => {
    const loaded = loadGalleryState();
    const params = new URLSearchParams(window.location.search);
    const queryRole = params.get("role");

    let nextState = loaded;
    if (queryRole === "fg" || queryRole === "client1" || queryRole === "client2") {
      nextState = { ...loaded, currentRole: queryRole };
    }

    setStore(nextState);
    setTitleInput(nextState.project.title);
    setDriveUrlInput(nextState.project.driveUrl);
    setHydrated(true);
  }, []);

  // Simpan setiap perubahan store ke localStorage
  useEffect(() => {
    if (!hydrated) return;
    saveGalleryState(store);
  }, [store, hydrated]);

  const fetchPhotosFromDrive = useCallback(async (targetUrl: string) => {
    const cleanUrl = targetUrl.trim();
    if (!cleanUrl) {
      setError("Link folder atau file Google Drive belum diisi.");
      return;
    }

    setLoadingPhotos(true);
    setError("");

    try {
      const res = await fetch(
        `/api/drive-photos?url=${encodeURIComponent(cleanUrl)}`,
        { cache: "no-store" }
      );
      const data: DrivePhotosResponse & { error?: string } = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal mengambil foto dari Google Drive.");
      }

      const items = Array.isArray(data.photos) ? data.photos : [];
      setStore((prev) => ({
        ...prev,
        cachedPhotos: items,
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat memuat foto."
      );
    } finally {
      setLoadingPhotos(false);
    }
  }, []);

  // Ambil foto otomatis jika sudah ada driveUrl dan cachedPhotos masih kosong
  useEffect(() => {
    if (!hydrated) return;
    if (store.project.driveUrl && store.cachedPhotos.length === 0) {
      fetchPhotosFromDrive(store.project.driveUrl);
    }
  }, [hydrated, store.project.driveUrl, store.cachedPhotos.length, fetchPhotosFromDrive]);

  function handleDummyLogin(role: UserRole) {
    setStatusBanner("");
    setStore((prev) => ({
      ...prev,
      currentRole: role,
    }));
  }

  function handleLogout() {
    setStatusBanner("");
    setStore((prev) => ({
      ...prev,
      currentRole: null,
    }));
  }

  async function handleSaveProjectConfig(e: FormEvent) {
    e.preventDefault();
    const cleanUrl = driveUrlInput.trim();
    if (!cleanUrl) {
      setError("Masukkan link Google Drive terlebih dahulu.");
      return;
    }

    const cleanTitle = titleInput.trim() || "Proyek Foto";

    setStore((prev) => ({
      ...prev,
      project: {
        ...prev.project,
        title: cleanTitle,
        driveUrl: cleanUrl,
        updatedAt: new Date().toISOString(),
      },
    }));

    setStatusBanner("Pengaturan proyek & link Google Drive disimpan ke localStorage.");
    await fetchPhotosFromDrive(cleanUrl);
  }

  function handleCopyShareLink(role: "client1" | "client2") {
    const shareUrl = `${window.location.origin}?role=${role}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedRole(role);
    setTimeout(() => setCopiedRole(null), 2000);
  }

  function togglePhotoSelection(clientKey: "client1" | "client2", photoId: string) {
    setStatusBanner("");
    setStore((prev) => {
      const current = prev.selections[clientKey];
      const exists = current.selectedIds.includes(photoId);
      const nextSelectedIds = exists
        ? current.selectedIds.filter((id) => id !== photoId)
        : [...current.selectedIds, photoId];

      return {
        ...prev,
        selections: {
          ...prev.selections,
          [clientKey]: {
            ...current,
            selectedIds: nextSelectedIds,
          },
        },
      };
    });
  }

  function updatePhotoNote(clientKey: "client1" | "client2", photoId: string, note: string) {
    setStore((prev) => {
      const current = prev.selections[clientKey];
      return {
        ...prev,
        selections: {
          ...prev.selections,
          [clientKey]: {
            ...current,
            notes: {
              ...current.notes,
              [photoId]: note,
            },
          },
        },
      };
    });
  }

  function handleSubmitClientSelection(clientKey: "client1" | "client2") {
    setStore((prev) => ({
      ...prev,
      selections: {
        ...prev.selections,
        [clientKey]: {
          ...prev.selections[clientKey],
          submittedAt: new Date().toISOString(),
        },
      },
    }));
    setStatusBanner(
      `Pilihan ${clientKey.toUpperCase()} telah disimpan dan dikirim ke daftar pantauan FG.`
    );
  }

  const filteredPhotos = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return store.cachedPhotos;
    return store.cachedPhotos.filter((p) => p.name.toLowerCase().includes(keyword));
  }, [store.cachedPhotos, searchQuery]);

  // Rekap untuk FG: foto mana saja yang dipilih oleh Client1 dan/atau Client2
  const fgSelectedSummary = useMemo(() => {
    const c1Set = new Set(store.selections.client1.selectedIds);
    const c2Set = new Set(store.selections.client2.selectedIds);

    return store.cachedPhotos
      .map((photo) => {
        const pickedBy: Array<"client1" | "client2"> = [];
        if (c1Set.has(photo.id)) pickedBy.push("client1");
        if (c2Set.has(photo.id)) pickedBy.push("client2");
        return {
          photo,
          pickedBy,
          noteClient1: store.selections.client1.notes[photo.id] || "",
          noteClient2: store.selections.client2.notes[photo.id] || "",
        };
      })
      .filter((entry) => {
        if (entry.pickedBy.length === 0) return false;
        if (fgFilterClient === "client1") return entry.pickedBy.includes("client1");
        if (fgFilterClient === "client2") return entry.pickedBy.includes("client2");
        return true;
      });
  }, [store.cachedPhotos, store.selections, fgFilterClient]);

  function handleCopyFgSummary() {
    const lines = fgSelectedSummary.map((item, idx) => {
      const rolesText = item.pickedBy.map((r) => r.toUpperCase()).join(", ");
      const notes = [
        item.noteClient1 ? `Client1: ${item.noteClient1}` : "",
        item.noteClient2 ? `Client2: ${item.noteClient2}` : "",
      ]
        .filter(Boolean)
        .join(" | ");
      return `${idx + 1}. ${item.photo.name} (ID: ${item.photo.id}) [${rolesText}]${
        notes ? ` — Catatan: ${notes}` : ""
      }`;
    });

    navigator.clipboard?.writeText(lines.join("\n")).catch(() => {});
    setStatusBanner("Daftar foto pilihan client berhasil disalin ke clipboard.");
  }

  // LAYAR DUMMY LOGIN
  if (!store.currentRole) {
    return (
      <main className="page-container">
        <section className="login-box">
          <span className="pill">LOCALSTORAGE DEMO</span>
          <h1>Pilih Akun (Dummy Login)</h1>
          <p className="page-subtitle">
            Masuk sebagai <strong>Fotografer (FG)</strong> untuk mengatur link folder Google Drive,
            atau sebagai <strong>Client 1 / Client 2</strong> untuk memilih foto yang ingin diedit.
          </p>

          <div className="role-grid">
            {DEMO_USERS.map((user) => (
              <button
                key={user.role}
                type="button"
                className="role-card"
                onClick={() => handleDummyLogin(user.role)}
              >
                <span className="role-badge">{user.badge}</span>
                <strong>{user.name}</strong>
                <p>{user.description}</p>
              </button>
            ))}
          </div>
        </section>
      </main>
    );
  }

  const isClient = store.currentRole === "client1" || store.currentRole === "client2";
  const activeClientSelection = isClient
    ? store.selections[store.currentRole as "client1" | "client2"]
    : null;

  return (
    <main className="page-container">
      {/* TOPBAR ROLE & SWITCHER */}
      <header className="topbar">
        <div>
          <span className="pill">
            LOGIN SEBAGAI: {store.currentRole.toUpperCase()}
          </span>
          <h1>{store.project.title}</h1>
          <p className="page-subtitle">
            Semua perubahan peran, link folder, dan pilihan foto tersimpan di{" "}
            <code>localStorage</code>.
          </p>
        </div>

        <div className="topbar-actions">
          {DEMO_USERS.map((u) => (
            <button
              key={u.role}
              type="button"
              className={`switch-btn ${store.currentRole === u.role ? "active" : ""}`}
              onClick={() => handleDummyLogin(u.role)}
            >
              {u.badge}
            </button>
          ))}
          <button type="button" className="ghost-btn" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </header>

      {statusBanner && <div className="info-banner">{statusBanner}</div>}
      {error && <div className="error-box">{error}</div>}

      {/* PANEL KHUSUS FG (ADMIN) */}
      {store.currentRole === "fg" && (
        <>
          <section className="panel-card">
            <h2>1. Setup Link Google Drive & Bagikan Link ke Client</h2>
            <form onSubmit={handleSaveProjectConfig} className="fg-form">
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="Nama proyek / sesi foto"
                className="text-input"
              />
              <input
                type="text"
                value={driveUrlInput}
                onChange={(e) => setDriveUrlInput(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="text-input flex-grow"
              />
              <button
                type="submit"
                disabled={loadingPhotos}
                className="primary-btn"
              >
                {loadingPhotos ? "Memuat..." : "Simpan & Muat Foto"}
              </button>
            </form>

            <div className="share-row">
              <span>Bagikan link akses ke client:</span>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => handleCopyShareLink("client1")}
              >
                {copiedRole === "client1" ? "Link Client 1 Tersalin ✓" : "Salin Link Client 1"}
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => handleCopyShareLink("client2")}
              >
                {copiedRole === "client2" ? "Link Client 2 Tersalin ✓" : "Salin Link Client 2"}
              </button>
            </div>
          </section>

          <section className="panel-card">
            <div className="rekap-header">
              <div>
                <h2>2. Daftar Foto yang Dipilih Client ({fgSelectedSummary.length})</h2>
                <p className="page-subtitle">
                  Client 1 memilih: <strong>{store.selections.client1.selectedIds.length}</strong> foto |
                  Client 2 memilih: <strong>{store.selections.client2.selectedIds.length}</strong> foto
                </p>
              </div>

              <div className="rekap-controls">
                <select
                  value={fgFilterClient}
                  onChange={(e) =>
                    setFgFilterClient(e.target.value as "all" | "client1" | "client2")
                  }
                  className="select-input"
                >
                  <option value="all">Semua Client</option>
                  <option value="client1">Hanya Client 1</option>
                  <option value="client2">Hanya Client 2</option>
                </select>
                {fgSelectedSummary.length > 0 && (
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={handleCopyFgSummary}
                  >
                    Salin Daftar Pilihan
                  </button>
                )}
              </div>
            </div>

            {fgSelectedSummary.length === 0 ? (
              <p className="muted-text">
                Belum ada foto yang dipilih oleh client. Login sebagai Client 1 atau Client 2
                untuk memilih foto.
              </p>
            ) : (
              <div className="picked-list">
                {fgSelectedSummary.map(({ photo, pickedBy, noteClient1, noteClient2 }) => (
                  <div key={photo.id} className="picked-item">
                    <img
                      src={photo.thumbnailUrl}
                      alt={photo.name}
                      referrerPolicy="no-referrer"
                      className="picked-thumb"
                      onClick={() => setSelectedPhoto(photo)}
                    />
                    <div className="picked-meta">
                      <strong>{photo.name}</strong>
                      <div className="picked-badges">
                        {pickedBy.map((r) => (
                          <span key={r} className="tag-badge">
                            {r.toUpperCase()}
                          </span>
                        ))}
                      </div>
                      {noteClient1 && (
                        <p className="note-line">
                          <strong>Client 1:</strong> {noteClient1}
                        </p>
                      )}
                      {noteClient2 && (
                        <p className="note-line">
                          <strong>Client 2:</strong> {noteClient2}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* BARIS PENCARIAN & RINGKASAN */}
      <div className="toolbar">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama foto..."
          className="search-input"
        />

        {isClient && activeClientSelection && (
          <div className="client-summary">
            <span>
              Dipilih: <strong>{activeClientSelection.selectedIds.length}</strong> foto
              {activeClientSelection.submittedAt ? " (Tersimpan)" : ""}
            </span>
            <button
              type="button"
              className="primary-btn"
              onClick={() =>
                handleSubmitClientSelection(store.currentRole as "client1" | "client2")
              }
            >
              Kirim Pilihan ke FG
            </button>
          </div>
        )}
      </div>

      {loadingPhotos && (
        <p className="muted-text">Memuat foto dari Google Drive...</p>
      )}

      {/* GALERI FOTO */}
      <section className="gallery-grid" aria-label="Galeri Foto">
        {filteredPhotos.map((photo) => {
          const clientKey = isClient ? (store.currentRole as "client1" | "client2") : null;
          const isSelected = clientKey
            ? store.selections[clientKey].selectedIds.includes(photo.id)
            : false;
          const noteValue = clientKey
            ? store.selections[clientKey].notes[photo.id] || ""
            : "";

          return (
            <article
              key={photo.id}
              className={`photo-card ${isSelected ? "selected" : ""}`}
            >
              <div
                className="photo-thumb"
                onClick={() => setSelectedPhoto(photo)}
              >
                <img
                  src={photo.thumbnailUrl}
                  alt={photo.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = "true";
                      img.src = `https://lh3.googleusercontent.com/d/${photo.id}=w800`;
                    }
                  }}
                  className="photo-img"
                />
              </div>

              <div className="photo-body">
                <div className="photo-top-row">
                  <span className="photo-name" title={photo.name}>
                    {photo.name}
                  </span>
                  <a
                    href={photo.driveViewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="photo-link"
                  >
                    Drive ↗
                  </a>
                </div>

                {clientKey && (
                  <div className="client-controls">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => togglePhotoSelection(clientKey, photo.id)}
                      />
                      <span>Pilih untuk diedit</span>
                    </label>

                    <input
                      type="text"
                      value={noteValue}
                      onChange={(e) =>
                        updatePhotoNote(clientKey, photo.id, e.target.value)
                      }
                      placeholder="Catatan edit (opsional)..."
                      className="note-input"
                    />
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>

      <LightboxModal
        photo={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
      />
    </main>
  );
}