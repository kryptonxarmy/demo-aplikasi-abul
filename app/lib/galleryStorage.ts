import type { DrivePhotoItem } from "@/app/api/drive-photos/route";

export type UserRole = "fg" | "client1" | "client2";

export interface DemoUser {
  role: UserRole;
  name: string;
  badge: string;
  description: string;
}

export interface ProjectConfig {
  id: string;
  title: string;
  driveUrl: string;
  updatedAt: string;
}

export interface ClientSelectionRecord {
  selectedIds: string[];
  notes: Record<string, string>; // key: photoId, value: catatan edit dari client
  submittedAt: string | null;
}

export interface GalleryStoreState {
  currentRole: UserRole | null;
  project: ProjectConfig;
  cachedPhotos: DrivePhotoItem[];
  selections: Record<Exclude<UserRole, "fg">, ClientSelectionRecord>;
}

export const DEMO_USERS: DemoUser[] = [
  {
    role: "fg",
    name: "Fotografer (FG Admin)",
    badge: "ADMIN",
    description: "Atur link Google Drive, bagikan link ke client, dan pantau foto pilihan.",
  },
  {
    role: "client1",
    name: "Client 1",
    badge: "CLIENT 1",
    description: "Pilih foto yang ingin diedit dan tambahkan catatan revisi.",
  },
  {
    role: "client2",
    name: "Client 2",
    badge: "CLIENT 2",
    description: "Pilih foto yang ingin diedit dan tambahkan catatan revisi.",
  },
];

export const DEFAULT_DRIVE_URL =
  "https://drive.google.com/drive/folders/1Wym0CMviqFFmA4leU_s7hS9VQXcOkKQs?usp=sharing";

const STORAGE_KEY = "fg_client_drive_gallery_v1";

export function getInitialStoreState(): GalleryStoreState {
  return {
    currentRole: null,
    project: {
      id: "project-utama",
      title: "Sesi Foto Utama",
      driveUrl: DEFAULT_DRIVE_URL,
      // ✅ PERBAIKAN: Gunakan string statis sebagai fallback awal.
      // Ini mencegah warning Next.js karena tidak ada evaluasi Date() saat prerender.
      updatedAt: "1970-01-01T00:00:00.000Z", 
    },
    cachedPhotos: [],
    selections: {
      client1: {
        selectedIds: [],
        notes: {},
        submittedAt: null,
      },
      client2: {
        selectedIds: [],
        notes: {},
        submittedAt: null,
      },
    },
  };
}

export function loadGalleryState(): GalleryStoreState {
  if (typeof window === "undefined") {
    return getInitialStoreState();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialStoreState();

    const parsed = JSON.parse(raw) as Partial<GalleryStoreState>;
    const fallback = getInitialStoreState();

    return {
      currentRole: parsed.currentRole ?? null,
      project: {
        ...fallback.project,
        ...(parsed.project ?? {}),
      },
      cachedPhotos: Array.isArray(parsed.cachedPhotos) ? parsed.cachedPhotos : [],
      selections: {
        client1: {
          ...fallback.selections.client1,
          ...(parsed.selections?.client1 ?? {}),
        },
        client2: {
          ...fallback.selections.client2,
          ...(parsed.selections?.client2 ?? {}),
        },
      },
    };
  } catch {
    return getInitialStoreState();
  }
}

export function saveGalleryState(state: GalleryStoreState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Abaikan jika storage penuh atau diblokir browser
  }
}