"use client";

import { useEffect, useState } from "react";
import {
  getInitialStoreState,
  loadGalleryState,
  saveGalleryState,
  type GalleryStoreState,
  type UserRole,
} from "../store/galleryStore";

function getRoleFromQuery(): UserRole | null {
  const role = new URLSearchParams(window.location.search).get("role");
  return role === "fg" || role === "client1" || role === "client2"
    ? role
    : null;
}

export function useGalleryStore() {
  const [store, setStore] = useState<GalleryStoreState>(getInitialStoreState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const loaded = loadGalleryState();
      const queryRole = getRoleFromQuery();
      setStore(queryRole ? { ...loaded, currentRole: queryRole } : loaded);
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (hydrated) saveGalleryState(store);
  }, [store, hydrated]);

  return { store, setStore, hydrated };
}
