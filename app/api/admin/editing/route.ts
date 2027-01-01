import { NextRequest, NextResponse } from "next/server";
import { JobStatus } from "@/src/generated/prisma/enums";
import { prisma } from "@/src/lib/prisma";
import {
  canTransitionJobStatus,
  isJobStatus,
} from "@/src/lib/jobStatuses";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/src/lib/adminSession";

const editingRelations = {
  booking: {
    select: {
      id: true,
      customerName: true,
      phone: true,
      serviceType: true,
      eventDate: true,
      status: true,
    },
  },
  galleries: {
    select: {
      id: true,
      type: true,
      status: true,
      folderUrl: true,
      selection: {
        select: {
          id: true,
          status: true,
          note: true,
          submittedAt: true,
          selectedPhotos: {
            select: {
              photo: {
                select: {
                  id: true,
                  name: true,
                  thumbnailUrl: true,
                  fullUrl: true,
                  driveViewUrl: true,
                },
              },
            },
          },
        },
      },
      photos: {
        orderBy: { position: "asc" as const },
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

function isAuthorized(request: NextRequest): boolean {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return Boolean(verifyAdminSessionToken(token));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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

  const jobId = new URL(request.url).searchParams.get("jobId");

  try {
    const jobs = await prisma.job.findMany({
      where: jobId
        ? { id: jobId }
        : { status: { in: [JobStatus.PHOTO_UPLOADED, JobStatus.EDITING] } },
      include: editingRelations,
      orderBy: [{ updatedAt: "desc" }, { scheduledAt: "asc" }],
      ...(jobId ? {} : { take: 100 }),
    });

    if (jobId && jobs.length === 0) {
      return errorResponse("Pekerjaan tidak ditemukan.", 404);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Data antrean editing berhasil dimuat.",
        data: jobId ? jobs[0] : jobs,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal mengambil antrean editing:", error);
    return errorResponse("Gagal mengambil antrean editing.", 500);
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
    return errorResponse("Payload editing tidak valid.", 400);
  }

  if (!isRecord(body) || typeof body.jobId !== "string") {
    return errorResponse("ID pekerjaan tidak valid.", 400);
  }
  if (!isJobStatus(body.status)) {
    return errorResponse("Status editing tidak valid.", 400);
  }

  const { jobId, status } = body;

  try {
    const existing = await prisma.job.findUnique({
      where: { id: jobId },
      select: { id: true, status: true },
    });

    if (!existing) return errorResponse("Pekerjaan tidak ditemukan.", 404);
    if (!canTransitionJobStatus(existing.status, status)) {
      return errorResponse(
        `Perubahan status pekerjaan dari ${existing.status} ke ${status} tidak diizinkan.`,
        409
      );
    }

    if (
      status === JobStatus.DELIVERED &&
      existing.status !== JobStatus.DELIVERED
    ) {
      const publishedFinalGallery = await prisma.gallery.findFirst({
        where: {
          jobId,
          type: "FINAL",
          status: "PUBLISHED",
          photos: { some: {} },
        },
        select: { id: true },
      });

      if (!publishedFinalGallery) {
        return errorResponse(
          "Publikasikan galeri final berisi foto sebelum menandai pekerjaan sebagai delivered.",
          409
        );
      }
    }

    const job = await prisma.job.update({
      where: { id: jobId },
      data: { status },
      select: {
        id: true,
        status: true,
        scheduledAt: true,
        updatedAt: true,
        booking: { select: { id: true, customerName: true } },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Status pekerjaan berhasil diperbarui.",
        data: job,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memperbarui status pekerjaan editing:", error);
    return errorResponse("Gagal memperbarui status pekerjaan.", 500);
  }
}
