import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  GalleryStatus,
  GalleryType,
} from "@/src/generated/prisma/enums";
import { prisma } from "@/src/lib/prisma";
import {
  DriveScrapeError,
  extractPublicDriveFolderId,
  scrapePublicDrivePhotos,
} from "@/src/lib/drivePhotoScraper";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/src/lib/adminSession";

type GalleryStatusValue = keyof typeof GalleryStatus;
type GalleryTypeValue = keyof typeof GalleryType;

const galleryRelations = {
  photos: {
    orderBy: { position: "asc" as const },
    select: {
      id: true,
      driveFileId: true,
      name: true,
      thumbnailUrl: true,
      fullUrl: true,
      driveViewUrl: true,
      position: true,
    },
  },
  job: {
    select: {
      id: true,
      status: true,
      scheduledAt: true,
      booking: {
        select: {
          id: true,
          customerName: true,
          serviceType: true,
        },
      },
    },
  },
};

function isAuthorized(request: NextRequest): boolean {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return Boolean(verifyAdminSessionToken(token));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isGalleryStatus(value: unknown): value is GalleryStatusValue {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(GalleryStatus, value)
  );
}

function isGalleryType(value: unknown): value is GalleryTypeValue {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(GalleryType, value)
  );
}

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, message, error: message },
    { status, headers: { "Cache-Control": "private, no-store" } }
  );
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return errorResponse("Sesi admin tidak valid.", 401);
  }

  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get("jobId");
  const rawType = searchParams.get("type");
  const rawStatus = searchParams.get("status");

  if (rawType && !isGalleryType(rawType)) {
    return errorResponse("Filter jenis galeri tidak valid.", 400);
  }
  if (rawStatus && !isGalleryStatus(rawStatus)) {
    return errorResponse("Filter status galeri tidak valid.", 400);
  }

  try {
    const galleries = await prisma.gallery.findMany({
      where: {
        ...(jobId ? { jobId } : {}),
        ...(rawType ? { type: rawType as GalleryTypeValue } : {}),
        ...(rawStatus ? { status: rawStatus as GalleryStatusValue } : {}),
      },
      include: galleryRelations,
      orderBy: { updatedAt: "desc" },
      take: 100,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Daftar galeri berhasil dimuat.",
        data: galleries,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal mengambil galeri:", error);
    return errorResponse("Gagal mengambil galeri.", 500);
  }
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return errorResponse("Sesi admin tidak valid.", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Payload galeri tidak valid.", 400);
  }

  if (
    !isRecord(body) ||
    typeof body.jobId !== "string" ||
    typeof body.folderUrl !== "string" ||
    !isGalleryType(body.type)
  ) {
    return errorResponse("Job, jenis galeri, dan URL folder wajib diisi.", 400);
  }

  const { jobId, folderUrl, type } = body;
  const folderId = extractPublicDriveFolderId(folderUrl);
  if (!folderId) {
    return errorResponse(
      "Masukkan URL atau ID folder Google Drive publik yang valid.",
      400
    );
  }

  try {
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      select: { id: true },
    });
    if (!job) return errorResponse("Pekerjaan tidak ditemukan.", 404);

    const scraped = await scrapePublicDrivePhotos(folderUrl);
    if (scraped.photos.length === 0) {
      return errorResponse(
        "Folder Drive tidak berisi foto publik yang dapat ditampilkan.",
        422
      );
    }

    const gallery = await prisma.gallery.upsert({
      where: { jobId_type: { jobId, type } },
      create: {
        jobId,
        type,
        folderId,
        folderUrl: scraped.folderUrl,
      },
      update: {
        folderId,
        folderUrl: scraped.folderUrl,
      },
      select: { id: true },
    });

    await prisma.$transaction(
      scraped.photos.map((photo, position) =>
        prisma.galleryPhoto.upsert({
          where: {
            galleryId_driveFileId: {
              galleryId: gallery.id,
              driveFileId: photo.id,
            },
          },
          create: {
            galleryId: gallery.id,
            driveFileId: photo.id,
            name: photo.name,
            thumbnailUrl: photo.thumbnailUrl,
            fullUrl: photo.fullUrl,
            driveViewUrl: photo.driveViewUrl,
            position,
          },
          update: {
            name: photo.name,
            thumbnailUrl: photo.thumbnailUrl,
            fullUrl: photo.fullUrl,
            driveViewUrl: photo.driveViewUrl,
            position,
          },
        })
      )
    );

    const result = await prisma.gallery.findUnique({
      where: { id: gallery.id },
      include: galleryRelations,
    });
    if (!result) throw new Error("Galeri tidak ditemukan setelah sinkronisasi.");

    return NextResponse.json(
      {
        success: true,
        message: `Galeri ${type === GalleryType.ORIGINAL ? "original" : "final"} berhasil disinkronkan.`,
        data: result,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    if (error instanceof DriveScrapeError) {
      return errorResponse(error.message, error.statusCode);
    }

    console.error("Gagal menyinkronkan galeri dari Google Drive:", error);
    return errorResponse("Gagal menyinkronkan galeri dari Google Drive.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAuthorized(request)) {
    return errorResponse("Sesi admin tidak valid.", 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Payload perubahan galeri tidak valid.", 400);
  }

  if (
    !isRecord(body) ||
    typeof body.galleryId !== "string" ||
    !isGalleryStatus(body.status)
  ) {
    return errorResponse("ID atau status galeri tidak valid.", 400);
  }

  const { galleryId, status } = body;

  try {
    const existing = await prisma.gallery.findUnique({
      where: { id: galleryId },
      select: {
        id: true,
        accessToken: true,
        _count: { select: { photos: true } },
      },
    });
    if (!existing) return errorResponse("Galeri tidak ditemukan.", 404);

    if (status === GalleryStatus.PUBLISHED && existing._count.photos === 0) {
      return errorResponse("Galeri tanpa foto tidak dapat dipublikasikan.", 409);
    }

    const gallery = await prisma.gallery.update({
      where: { id: galleryId },
      data: {
        status,
        accessToken:
          status === GalleryStatus.PUBLISHED
            ? existing.accessToken ?? randomBytes(32).toString("base64url")
            : null,
      },
      include: galleryRelations,
    });

    return NextResponse.json(
      {
        success: true,
        message:
          status === GalleryStatus.PUBLISHED
            ? "Galeri berhasil dipublikasikan."
            : "Status galeri berhasil diperbarui dan tautan lama dicabut.",
        data: gallery,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memperbarui status galeri:", error);
    return errorResponse("Gagal memperbarui status galeri.", 500);
  }
}
