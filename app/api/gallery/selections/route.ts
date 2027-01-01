import { NextRequest, NextResponse } from "next/server";
import { PhotoSelectionStatus } from "@/src/generated/prisma/enums";
import { prisma } from "@/src/lib/prisma";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/src/lib/adminSession";

type SelectionStatusValue = keyof typeof PhotoSelectionStatus;

class SelectionRequestError extends Error {
  constructor(
    message: string,
    readonly statusCode: number
  ) {
    super(message);
  }
}

function isAuthorized(request: NextRequest): boolean {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return Boolean(verifyAdminSessionToken(token));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSelectionStatus(value: unknown): value is SelectionStatusValue {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(PhotoSelectionStatus, value)
  );
}

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, message, error: message },
    { status, headers: { "Cache-Control": "private, no-store" } }
  );
}

const selectionDetails = {
  id: true,
  status: true,
  note: true,
  submittedAt: true,
  selectedPhotos: {
    orderBy: { createdAt: "asc" as const },
    select: {
      photo: {
        select: {
          id: true,
          name: true,
          thumbnailUrl: true,
          fullUrl: true,
          driveViewUrl: true,
          position: true,
        },
      },
    },
  },
};

async function findPublishedOriginalGallery(token: string) {
  return prisma.gallery.findFirst({
    where: {
      accessToken: token,
      type: "ORIGINAL",
      status: "PUBLISHED",
    },
    select: { id: true },
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const selectionId = searchParams.get("selectionId");

  if (selectionId) {
    if (!isAuthorized(request)) {
      return errorResponse("Sesi admin tidak valid.", 401);
    }

    try {
      const selection = await prisma.photoSelection.findUnique({
        where: { id: selectionId },
        select: {
          ...selectionDetails,
          gallery: {
            select: {
              id: true,
              type: true,
              job: {
                select: {
                  id: true,
                  booking: {
                    select: {
                      id: true,
                      customerName: true,
                      serviceType: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
      if (!selection) return errorResponse("Pilihan foto tidak ditemukan.", 404);

      return NextResponse.json(
        {
          success: true,
          message: "Pilihan foto berhasil dimuat.",
          data: selection,
        },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    } catch (error) {
      console.error("Gagal mengambil pilihan foto admin:", error);
      return errorResponse("Gagal mengambil pilihan foto.", 500);
    }
  }

  const token = searchParams.get("token");
  if (!token || token.length > 128) {
    return errorResponse("Token galeri tidak valid.", 404);
  }

  try {
    const gallery = await findPublishedOriginalGallery(token);
    if (!gallery) return errorResponse("Galeri tidak ditemukan.", 404);

    const selection = await prisma.photoSelection.findUnique({
      where: { galleryId: gallery.id },
      select: selectionDetails,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Pilihan foto berhasil dimuat.",
        data: {
          galleryId: gallery.id,
          selection,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal mengambil pilihan foto client:", error);
    return errorResponse("Gagal mengambil pilihan foto.", 500);
  }
}

export async function PUT(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Payload pilihan foto tidak valid.", 400);
  }

  if (
    !isRecord(body) ||
    typeof body.token !== "string" ||
    !Array.isArray(body.photoIds) ||
    !body.photoIds.every((photoId) => typeof photoId === "string")
  ) {
    return errorResponse("Token dan daftar foto pilihan wajib diisi.", 400);
  }

  const token = body.token;
  const photoIds = body.photoIds as string[];
  const hasNote = Object.prototype.hasOwnProperty.call(body, "note");
  if (!token || token.length > 128 || new Set(photoIds).size !== photoIds.length) {
    return errorResponse("Token tidak valid atau terdapat ID foto duplikat.", 400);
  }
  if (
    body.note !== undefined &&
    body.note !== null &&
    (typeof body.note !== "string" || body.note.length > 2000)
  ) {
    return errorResponse("Catatan seleksi tidak valid.", 400);
  }

  try {
    const selectionId = await prisma.$transaction(async (transaction) => {
      const gallery = await transaction.gallery.findFirst({
        where: {
          accessToken: token,
          type: "ORIGINAL",
          status: "PUBLISHED",
        },
        select: { id: true },
      });
      if (!gallery) {
        throw new SelectionRequestError("Galeri tidak ditemukan.", 404);
      }

      const existing = await transaction.photoSelection.findUnique({
        where: { galleryId: gallery.id },
        select: { id: true, status: true },
      });
      if (
        existing &&
        existing.status !== PhotoSelectionStatus.DRAFT
      ) {
        throw new SelectionRequestError(
          "Pilihan sudah dikirim dan tidak dapat diubah tanpa dibuka kembali admin.",
          409
        );
      }

      const ownedPhotoCount = await transaction.galleryPhoto.count({
        where: { galleryId: gallery.id, id: { in: photoIds } },
      });
      if (ownedPhotoCount !== photoIds.length) {
        throw new SelectionRequestError(
          "Satu atau beberapa foto bukan bagian dari galeri ini.",
          400
        );
      }

      const selection = existing
        ? await transaction.photoSelection.update({
            where: { id: existing.id },
            data: {
              ...(hasNote
                ? {
                    note:
                      typeof body.note === "string"
                        ? body.note.trim() || null
                        : null,
                  }
                : {}),
            },
            select: { id: true },
          })
        : await transaction.photoSelection.create({
            data: {
              galleryId: gallery.id,
              note:
                typeof body.note === "string" ? body.note.trim() || null : null,
            },
            select: { id: true },
          });

      await transaction.selectedPhoto.deleteMany({
        where: { selectionId: selection.id },
      });
      if (photoIds.length > 0) {
        await transaction.selectedPhoto.createMany({
          data: photoIds.map((photoId) => ({
            selectionId: selection.id,
            photoId,
          })),
        });
      }

      return selection.id;
    });

    const selection = await prisma.photoSelection.findUnique({
      where: { id: selectionId },
      select: selectionDetails,
    });
    if (!selection) throw new Error("Pilihan foto tidak ditemukan setelah disimpan.");

    return NextResponse.json(
      {
        success: true,
        message: "Draft pilihan foto berhasil disimpan.",
        data: selection,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    if (error instanceof SelectionRequestError) {
      return errorResponse(error.message, error.statusCode);
    }
    console.error("Gagal menyimpan draft pilihan foto:", error);
    return errorResponse("Gagal menyimpan draft pilihan foto.", 500);
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Payload submit pilihan foto tidak valid.", 400);
  }

  if (!isRecord(body) || typeof body.token !== "string" || !body.token) {
    return errorResponse("Token galeri wajib diisi.", 400);
  }
  if (body.token.length > 128) {
    return errorResponse("Token galeri tidak valid.", 404);
  }

  try {
    const gallery = await findPublishedOriginalGallery(body.token);
    if (!gallery) return errorResponse("Galeri tidak ditemukan.", 404);

    const existing = await prisma.photoSelection.findUnique({
      where: { galleryId: gallery.id },
      select: {
        id: true,
        status: true,
        _count: { select: { selectedPhotos: true } },
      },
    });
    if (!existing || existing._count.selectedPhotos === 0) {
      return errorResponse("Pilih minimal satu foto sebelum mengirim seleksi.", 409);
    }
    if (existing.status !== PhotoSelectionStatus.DRAFT) {
      return errorResponse("Pilihan foto sudah pernah dikirim.", 409);
    }

    const updated = await prisma.photoSelection.updateMany({
      where: {
        id: existing.id,
        status: PhotoSelectionStatus.DRAFT,
      },
      data: {
        status: PhotoSelectionStatus.SUBMITTED,
        submittedAt: new Date(),
      },
    });
    if (updated.count !== 1) {
      return errorResponse("Pilihan foto sudah berubah. Muat ulang sebelum mencoba lagi.", 409);
    }

    const selection = await prisma.photoSelection.findUnique({
      where: { id: existing.id },
      select: selectionDetails,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Pilihan foto berhasil dikirim ke studio.",
        data: selection,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal mengirim pilihan foto:", error);
    return errorResponse("Gagal mengirim pilihan foto.", 500);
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
    return errorResponse("Payload perubahan status seleksi tidak valid.", 400);
  }

  if (
    !isRecord(body) ||
    typeof body.selectionId !== "string" ||
    !isSelectionStatus(body.status)
  ) {
    return errorResponse("ID atau status seleksi tidak valid.", 400);
  }

  try {
    const existing = await prisma.photoSelection.findUnique({
      where: { id: body.selectionId },
      select: { id: true, status: true, submittedAt: true },
    });
    if (!existing) return errorResponse("Pilihan foto tidak ditemukan.", 404);

    const nextStatus = body.status;
    const allowedTransitions: Record<
      SelectionStatusValue,
      readonly SelectionStatusValue[]
    > = {
      DRAFT: [],
      SUBMITTED: ["IN_REVIEW", "COMPLETED", "DRAFT"],
      IN_REVIEW: ["COMPLETED", "DRAFT"],
      COMPLETED: ["DRAFT"],
    };

    if (
      existing.status !== nextStatus &&
      !allowedTransitions[existing.status].includes(nextStatus)
    ) {
      return errorResponse(
        `Perubahan status seleksi dari ${existing.status} ke ${nextStatus} tidak diizinkan.`,
        409
      );
    }

    const selection = await prisma.photoSelection.update({
      where: { id: existing.id },
      data: {
        status: nextStatus,
        submittedAt:
          nextStatus === PhotoSelectionStatus.DRAFT
            ? null
            : nextStatus === PhotoSelectionStatus.SUBMITTED
              ? existing.submittedAt ?? new Date()
              : existing.submittedAt,
      },
      select: selectionDetails,
    });

    return NextResponse.json(
      {
        success: true,
        message:
          nextStatus === PhotoSelectionStatus.DRAFT
            ? "Seleksi dibuka kembali untuk klien."
            : "Status seleksi berhasil diperbarui.",
        data: selection,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memperbarui status seleksi:", error);
    return errorResponse("Gagal memperbarui status seleksi.", 500);
  }
}
