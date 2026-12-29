"use client";

import { useEffect } from "react";
import type { DrivePhotoItem } from "@/app/api/drive-photos/route";

interface LightboxModalProps {
  photo: DrivePhotoItem | null;
  onClose: () => void;
}

export default function LightboxModal({ photo, onClose }: LightboxModalProps) {
  useEffect(() => {
    if (!photo) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [photo, onClose]);

  if (!photo) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Tutup pratinjau"
        >
          ✕
        </button>
        <img
          src={photo.fullUrl}
          alt={photo.name}
          referrerPolicy="no-referrer"
          className="modal-image"
        />
        <div className="modal-footer">
          <span>{photo.name}</span>
          <a
            href={photo.driveViewUrl}
            target="_blank"
            rel="noreferrer"
            className="modal-link"
          >
            Buka di Google Drive ↗
          </a>
        </div>
      </div>
    </div>
  );
}