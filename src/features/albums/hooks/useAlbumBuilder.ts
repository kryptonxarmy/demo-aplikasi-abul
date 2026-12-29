"use client";

import { useState } from "react";
import { initialAlbums } from "../store/albumStore";
import type { AlbumItem } from "../types/album";

export function useAlbumBuilder() {
  const [albums, setAlbums] = useState<AlbumItem[]>(initialAlbums);

  function addAlbum(album: AlbumItem) {
    setAlbums((current) => [...current, album]);
  }

  return { albums, addAlbum };
}
