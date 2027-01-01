export interface DrivePhotoItem {
  id: string;
  name: string;
  thumbnailUrl: string;
  fullUrl: string;
  driveViewUrl: string;
}

export interface DrivePhotosResponse {
  folderUrl: string;
  count: number;
  photos: DrivePhotoItem[];
}

export class DriveScrapeError extends Error {
  constructor(
    message: string,
    readonly statusCode = 502
  ) {
    super(message);
    this.name = "DriveScrapeError";
  }
}

const DRIVE_ID_PATTERN = /^[a-zA-Z0-9_-]{10,}$/;
const IMAGE_EXTENSION_PATTERN = "(?:jpe?g|png|webp|gif|bmp|heic|avif)";

function getDriveUrl(input: string): URL | null {
  try {
    const url = new URL(input);
    return url.protocol === "https:" && url.hostname === "drive.google.com"
      ? url
      : null;
  } catch {
    return null;
  }
}

export function extractPublicDriveFolderId(input: string): string | null {
  const trimmed = input.trim();
  if (DRIVE_ID_PATTERN.test(trimmed)) return trimmed;

  const url = getDriveUrl(trimmed);
  const match = url?.pathname.match(
    /^\/drive\/(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]{10,})/
  );
  return match?.[1] ?? null;
}

function extractFileId(input: string): string | null {
  const url = getDriveUrl(input.trim());
  if (!url) return null;

  const pathMatch = url.pathname.match(
    /^\/(?:file\/d|d)\/([a-zA-Z0-9_-]{10,})/
  );
  if (pathMatch?.[1]) return pathMatch[1];

  const queryId = url.searchParams.get("id");
  return queryId && DRIVE_ID_PATTERN.test(queryId) ? queryId : null;
}

function decodeEscapedText(raw: string): string {
  return raw
    .replace(/\\u003d/gi, "=")
    .replace(/\\u0026/gi, "&")
    .replace(/\\u002f/gi, "/")
    .replace(/\\"/g, '"')
    .trim();
}

function extractNameFromFolderHtml(html: string, fileId: string): string | null {
  const escapedId = fileId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const afterMatch = html.match(
    new RegExp(
      `${escapedId}[\\s\\S]{0,250}?"([^"\\n\\r]+?\\.${IMAGE_EXTENSION_PATTERN})"`,
      "i"
    )
  );
  if (afterMatch?.[1]) return decodeEscapedText(afterMatch[1]);

  const beforeMatch = html.match(
    new RegExp(
      `"([^"\\n\\r]+?\\.${IMAGE_EXTENSION_PATTERN})"[\\s\\S]{0,250}?${escapedId}`,
      "i"
    )
  );
  return beforeMatch?.[1] ? decodeEscapedText(beforeMatch[1]) : null;
}

async function fetchFileNameFromViewPage(fileId: string): Promise<string | null> {
  const response = await fetch(
    `https://drive.google.com/file/d/${fileId}/view?hl=en`,
    {
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
    }
  );
  if (!response.ok) return null;

  const html = await response.text();
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (!titleMatch?.[1]) return null;

  const cleanTitle = decodeEscapedText(titleMatch[1])
    .replace(/\s*-\s*Google Drive\s*$/i, "")
    .trim();
  return !cleanTitle || /^Google Drive$/i.test(cleanTitle) ? null : cleanTitle;
}

function extractCandidateFileIds(html: string, folderId: string): string[] {
  const ids = new Set<string>();
  const pattern =
    /(?:\/file\/d\/|\/d\/|[?&]id=|["'])([a-zA-Z0-9_-]{25,45})["']/g;

  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) !== null) {
    const candidate = match[1];
    if (!candidate || candidate === folderId) continue;
    if (/^[a-f0-9]{32,40}$/i.test(candidate)) continue;
    if (candidate.startsWith("AIza")) continue;
    if (/^[A-Z][a-zA-Z0-9]+_(on|off)$/.test(candidate)) continue;
    ids.add(candidate);
  }

  return Array.from(ids);
}

async function isValidPublicImage(fileId: string): Promise<boolean> {
  const response = await fetch(
    `https://drive.google.com/thumbnail?id=${fileId}&sz=w400`,
    {
      redirect: "follow",
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
    }
  );
  if (!response.ok) return false;
  return (response.headers.get("content-type") ?? "").startsWith("image/");
}

function toDrivePhoto(fileId: string, name: string): DrivePhotoItem {
  return {
    id: fileId,
    name,
    thumbnailUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`,
    fullUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=w1600`,
    driveViewUrl: `https://drive.google.com/file/d/${fileId}/view`,
  };
}

async function scrapeSingleFile(fileId: string): Promise<DrivePhotosResponse> {
  const valid = await isValidPublicImage(fileId);
  const name = valid ? await fetchFileNameFromViewPage(fileId) : null;
  const photos = valid ? [toDrivePhoto(fileId, name ?? "Gambar 1")] : [];

  return {
    folderUrl: `https://drive.google.com/file/d/${fileId}/view`,
    count: photos.length,
    photos,
  };
}

export async function scrapePublicDrivePhotos(
  input: string
): Promise<DrivePhotosResponse> {
  const folderId = extractPublicDriveFolderId(input);
  if (!folderId) {
    const fileId = extractFileId(input);
    if (fileId) return scrapeSingleFile(fileId);

    throw new DriveScrapeError(
      "URL atau ID folder/file Google Drive publik tidak valid.",
      400
    );
  }

  const folderUrl = `https://drive.google.com/drive/folders/${folderId}?hl=en`;
  const response = await fetch(folderUrl, {
    cache: "no-store",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
  });

  if (!response.ok) {
    throw new DriveScrapeError(
      `Gagal mengambil halaman folder Google Drive (HTTP ${response.status}).`
    );
  }

  const html = await response.text();
  const candidates = extractCandidateFileIds(html, folderId);
  const verifiedIds: string[] = [];

  for (let index = 0; index < candidates.length; index += 10) {
    const batch = candidates.slice(index, index + 10);
    const checks = await Promise.all(
      batch.map(async (id) => ({ id, valid: await isValidPublicImage(id) }))
    );
    verifiedIds.push(...checks.filter((item) => item.valid).map((item) => item.id));
  }

  const photos = await Promise.all(
    verifiedIds.map(async (id, index) => {
      const nameFromFolder = extractNameFromFolderHtml(html, id);
      const name =
        nameFromFolder ?? (await fetchFileNameFromViewPage(id)) ?? `Gambar ${index + 1}`;
      return toDrivePhoto(id, name);
    })
  );

  return {
    folderUrl: `https://drive.google.com/drive/folders/${folderId}?usp=sharing`,
    count: photos.length,
    photos,
  };
}
