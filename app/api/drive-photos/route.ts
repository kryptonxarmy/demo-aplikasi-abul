import { NextRequest, NextResponse } from "next/server";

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

const DEFAULT_FOLDER_URL =
  "https://drive.google.com/drive/folders/1Wym0CMviqFFmA4leU_s7hS9VQXcOkKQs?usp=sharing";

function extractFolderId(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  const match = trimmed.match(/\/folders\/([a-zA-Z0-9_-]{10,})/);
  if (match?.[1]) return match[1];

  if (/^[a-zA-Z0-9_-]{10,}$/.test(trimmed)) return trimmed;

  return null;
}

function extractFileId(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
  if (fileMatch?.[1]) return fileMatch[1];

  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (queryMatch?.[1]) return queryMatch[1];

  return null;
}

/**
 * Mencoba mencocokkan nama file (dengan ekstensi gambar umum) yang muncul
 * dekat dengan fileId di dalam HTML halaman folder.
 */
function extractNameFromFolderHtml(html: string, fileId: string): string | null {
  const escapedId = fileId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // Pola 1: "...<fileId>..." diikuti nama file berakhiran ekstensi gambar
  const afterRegex = new RegExp(
    `${escapedId}[\\s\\S]{0,250}?"([^"\\n\\r]+?\\.(?:jpe?g|png|webp|gif|bmp|heic|avif))"`
    ,
    "i"
  );
  const afterMatch = html.match(afterRegex);
  if (afterMatch?.[1]) {
    return decodeEscapedText(afterMatch[1]);
  }

  // Pola 2: nama file berakhiran ekstensi gambar muncul sebelum <fileId>
  const beforeRegex = new RegExp(
    `"([^"\\n\\r]+?\\.(?:jpe?g|png|webp|gif|bmp|heic|avif))"[\\s\\S]{0,250}?${escapedId}`
    ,
    "i"
  );
  const beforeMatch = html.match(beforeRegex);
  if (beforeMatch?.[1]) {
    return decodeEscapedText(beforeMatch[1]);
  }

  return null;
}

function decodeEscapedText(raw: string): string {
  return raw
    .replace(/\\u003d/gi, "=")
    .replace(/\\u0026/gi, "&")
    .replace(/\\u002f/gi, "/")
    .replace(/\\"/g, '"')
    .trim();
}

/**
 * Fallback: mengambil nama file dari <title> halaman /file/d/<id>/view
 * (biasanya berformat "<nama file> - Google Drive").
 */
async function fetchFileNameFromViewPage(fileId: string): Promise<string | null> {
  try {
    const res = await fetch(`https://drive.google.com/file/d/${fileId}/view?hl=en`, {
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
    if (!res.ok) return null;

    const html = await res.text();
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    if (!titleMatch?.[1]) return null;

    const cleanTitle = decodeEscapedText(titleMatch[1])
      .replace(/\s*-\s*Google Drive\s*$/i, "")
      .trim();

    if (!cleanTitle || /^Google Drive$/i.test(cleanTitle)) {
      return null;
    }

    return cleanTitle;
  } catch {
    return null;
  }
}

function extractCandidateFileIds(html: string, folderId: string): string[] {
  const ids = new Set<string>();

  const patterns = [
    /(?:\/file\/d\/|\/d\/|[?&]id=|["'])([a-zA-Z0-9_-]{25,45})["']/g,
  ];

  for (const regex of patterns) {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(html)) !== null) {
      const candidate = match[1];
      if (!candidate || candidate === folderId) continue;
      if (/^[a-f0-9]{32,40}$/i.test(candidate)) continue;
      if (candidate.startsWith("AIza")) continue;
      if (/^[A-Z][a-zA-Z0-9]+_(on|off)$/.test(candidate)) continue;
      ids.add(candidate);
    }
  }

  return Array.from(ids);
}

async function isValidPublicImage(fileId: string): Promise<boolean> {
  const thumbUrl = `https://drive.google.com/thumbnail?id=${fileId}&sz=w400`;
  try {
    const res = await fetch(thumbUrl, {
      redirect: "follow",
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
    });
    if (!res.ok) return false;
    const contentType = res.headers.get("content-type") || "";
    return contentType.startsWith("image/");
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawInput =
      searchParams.get("url") ??
      searchParams.get("folderId") ??
      DEFAULT_FOLDER_URL;

    const directFileId = extractFileId(rawInput);
    if (directFileId && !rawInput.includes("/folders/")) {
      const valid = await isValidPublicImage(directFileId);
      const resolvedName = valid
        ? (await fetchFileNameFromViewPage(directFileId)) ?? "Gambar 1"
        : null;

      const photos: DrivePhotoItem[] =
        valid && resolvedName
          ? [
              {
                id: directFileId,
                name: resolvedName,
                thumbnailUrl: `https://drive.google.com/thumbnail?id=${directFileId}&sz=w800`,
                fullUrl: `https://drive.google.com/thumbnail?id=${directFileId}&sz=w1600`,
                driveViewUrl: `https://drive.google.com/file/d/${directFileId}/view`,
              },
            ]
          : [];

      return NextResponse.json({
        folderUrl: rawInput,
        count: photos.length,
        photos,
      } satisfies DrivePhotosResponse);
    }

    const folderId = extractFolderId(rawInput);
    if (!folderId) {
      return NextResponse.json(
        { error: "URL atau ID folder/file Google Drive tidak valid." },
        { status: 400 }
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
      return NextResponse.json(
        {
          error: `Gagal mengambil halaman folder Google Drive (HTTP ${response.status}).`,
        },
        { status: response.status }
      );
    }

    const html = await response.text();
    const candidates = extractCandidateFileIds(html, folderId);

    const verifiedIds: string[] = [];
    const batchSize = 10;

    for (let i = 0; i < candidates.length; i += batchSize) {
      const batch = candidates.slice(i, i + batchSize);
      const checks = await Promise.all(
        batch.map(async (id) => ({
          id,
          ok: await isValidPublicImage(id),
        }))
      );
      for (const item of checks) {
        if (item.ok) verifiedIds.push(item.id);
      }
    }

    const photos: DrivePhotoItem[] = await Promise.all(
      verifiedIds.map(async (id, index) => {
        const nameFromFolder = extractNameFromFolderHtml(html, id);
        const nameFromView = nameFromFolder
          ? null
          : await fetchFileNameFromViewPage(id);

        return {
          id,
          name: nameFromFolder ?? nameFromView ?? `Gambar ${index + 1}`,
          thumbnailUrl: `https://drive.google.com/thumbnail?id=${id}&sz=w800`,
          fullUrl: `https://drive.google.com/thumbnail?id=${id}&sz=w1600`,
          driveViewUrl: `https://drive.google.com/file/d/${id}/view`,
        };
      })
    );

    return NextResponse.json({
      folderUrl: `https://drive.google.com/drive/folders/${folderId}?usp=sharing`,
      count: photos.length,
      photos,
    } satisfies DrivePhotosResponse);
  } catch (err) {
    console.error("Error saat memproses folder Google Drive:", err);
    return NextResponse.json(
      {
        error:
          "Terjadi kesalahan pada server saat memproses folder Google Drive.",
      },
      { status: 500 }
    );
  }
}