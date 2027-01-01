import { NextRequest, NextResponse } from "next/server";
import {
  BookingStatus,
  GalleryStatus,
  GalleryType,
  JobStatus,
} from "@/src/generated/prisma/enums";
import { prisma } from "@/src/lib/prisma";
import {
  canTransitionJobStatus,
  isJobStatus,
  type JobStatusValue,
} from "@/src/lib/jobStatuses";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/src/lib/adminSession";

const jobSelect = {
  id: true,
  bookingId: true,
  scheduledAt: true,
  endAt: true,
  location: true,
  notes: true,
  status: true,
  createdAt: true,
  updatedAt: true,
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

function parseDateTime(value: unknown): Date | null {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T.+(?:Z|[+-]\d{2}:\d{2})$/i.test(value)
  ) {
    return null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, message, error: message },
    { status, headers: { "Cache-Control": "private, no-store" } }
  );
}

async function findScheduleConflict(
  scheduledAt: Date,
  endAt: Date | null,
  excludeJobId?: string
) {
  const where = {
    status: { notIn: [JobStatus.CANCELLED, JobStatus.COMPLETED] },
    ...(excludeJobId ? { id: { not: excludeJobId } } : {}),
    OR: endAt
      ? [
          { scheduledAt: { lt: endAt }, endAt: { gt: scheduledAt } },
          {
            scheduledAt: { gte: scheduledAt, lt: endAt },
            endAt: null,
          },
        ]
      : [
          { scheduledAt, endAt: null },
          { scheduledAt: { lte: scheduledAt }, endAt: { gt: scheduledAt } },
        ],
  };

  return prisma.job.findFirst({
    where,
    select: { id: true, bookingId: true, scheduledAt: true, endAt: true },
  });
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return errorResponse("Sesi admin tidak valid.", 401);
  }

  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get("id");

  try {
    if (jobId) {
      const job = await prisma.job.findUnique({
        where: { id: jobId },
        select: jobSelect,
      });
      if (!job) return errorResponse("Pekerjaan tidak ditemukan.", 404);

      return NextResponse.json(
        { success: true, message: "Detail pekerjaan berhasil dimuat.", data: job },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const rawStatus = searchParams.get("status");
    if (rawStatus && !isJobStatus(rawStatus)) {
      return errorResponse("Filter status pekerjaan tidak valid.", 400);
    }

    const fromRaw = searchParams.get("from");
    const toRaw = searchParams.get("to");
    if (Boolean(fromRaw) !== Boolean(toRaw)) {
      return errorResponse("Filter from dan to harus diberikan bersama.", 400);
    }

    const from = fromRaw ? parseDateTime(fromRaw) : null;
    const to = toRaw ? parseDateTime(toRaw) : null;
    if ((fromRaw && !from) || (toRaw && !to) || (from && to && from >= to)) {
      return errorResponse("Rentang tanggal pekerjaan tidak valid.", 400);
    }

    const page = Math.max(
      1,
      Number.parseInt(searchParams.get("page") ?? "1", 10) || 1
    );
    const pageSize = Math.min(
      100,
      Math.max(
        1,
        Number.parseInt(searchParams.get("pageSize") ?? "25", 10) || 25
      )
    );
    const serviceType = searchParams.get("serviceType");
    const where = {
      ...(rawStatus ? { status: rawStatus as JobStatusValue } : {}),
      ...(serviceType ? { booking: { serviceType } } : {}),
      ...(from && to
        ? {
            OR: [
              { scheduledAt: { lt: to }, endAt: { gt: from } },
              { scheduledAt: { gte: from, lt: to }, endAt: null },
            ],
          }
        : {}),
    };

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        select: jobSelect,
        orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.job.count({ where }),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Daftar pekerjaan berhasil dimuat.",
        data: {
          items: jobs,
          pagination: {
            page,
            pageSize,
            total,
            totalPages: Math.ceil(total / pageSize),
          },
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal mengambil daftar pekerjaan:", error);
    return errorResponse("Gagal mengambil daftar pekerjaan.", 500);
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
    return errorResponse("Payload pekerjaan tidak valid.", 400);
  }

  if (
    !isRecord(body) ||
    typeof body.bookingId !== "string" ||
    body.bookingId.trim() === ""
  ) {
    return errorResponse("ID booking wajib diisi.", 400);
  }

  const scheduledAt = parseDateTime(body.scheduledAt);
  const endAt =
    body.endAt === undefined || body.endAt === null
      ? null
      : parseDateTime(body.endAt);
  if (!scheduledAt || (body.endAt != null && !endAt)) {
    return errorResponse("Jadwal pekerjaan tidak valid.", 400);
  }
  if (endAt && endAt <= scheduledAt) {
    return errorResponse("Waktu selesai harus setelah waktu mulai.", 400);
  }
  if (
    (body.location !== undefined &&
      body.location !== null &&
      typeof body.location !== "string") ||
    (body.notes !== undefined &&
      body.notes !== null &&
      typeof body.notes !== "string")
  ) {
    return errorResponse("Lokasi atau catatan pekerjaan tidak valid.", 400);
  }

  const bookingId = body.bookingId.trim();

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { id: true, status: true },
    });
    if (!booking) return errorResponse("Booking tidak ditemukan.", 404);
    if (booking.status !== BookingStatus.CONFIRMED) {
      return errorResponse(
        "Pekerjaan hanya dapat dijadwalkan untuk booking yang sudah dikonfirmasi.",
        409
      );
    }

    const existingJob = await prisma.job.findUnique({
      where: { bookingId },
      select: { id: true },
    });
    if (existingJob) {
      return errorResponse("Booking ini sudah memiliki pekerjaan.", 409);
    }

    const conflict = await findScheduleConflict(scheduledAt, endAt);
    if (conflict) {
      return errorResponse(
        `Jadwal bertabrakan dengan pekerjaan ${conflict.id}.`,
        409
      );
    }

    const job = await prisma.job.create({
      data: {
        bookingId,
        scheduledAt,
        endAt,
        location:
          typeof body.location === "string" && body.location.trim()
            ? body.location.trim()
            : null,
        notes:
          typeof body.notes === "string" && body.notes.trim()
            ? body.notes.trim()
            : null,
      },
      select: jobSelect,
    });

    return NextResponse.json(
      { success: true, message: "Pekerjaan berhasil dijadwalkan.", data: job },
      {
        status: 201,
        headers: { "Cache-Control": "private, no-store" },
      }
    );
  } catch (error) {
    console.error("Gagal membuat pekerjaan:", error);
    return errorResponse("Gagal membuat pekerjaan.", 500);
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
    return errorResponse("Payload perubahan pekerjaan tidak valid.", 400);
  }

  if (!isRecord(body) || typeof body.jobId !== "string") {
    return errorResponse("ID pekerjaan tidak valid.", 400);
  }
  if (body.status !== undefined && !isJobStatus(body.status)) {
    return errorResponse("Status pekerjaan tidak valid.", 400);
  }
  if (
    body.location !== undefined &&
    body.location !== null &&
    typeof body.location !== "string"
  ) {
    return errorResponse("Lokasi pekerjaan tidak valid.", 400);
  }
  if (
    body.notes !== undefined &&
    body.notes !== null &&
    typeof body.notes !== "string"
  ) {
    return errorResponse("Catatan pekerjaan tidak valid.", 400);
  }

  const hasScheduledAt = Object.prototype.hasOwnProperty.call(
    body,
    "scheduledAt"
  );
  const hasEndAt = Object.prototype.hasOwnProperty.call(body, "endAt");
  const hasLocation = Object.prototype.hasOwnProperty.call(body, "location");
  const hasNotes = Object.prototype.hasOwnProperty.call(body, "notes");
  const hasStatus = Object.prototype.hasOwnProperty.call(body, "status");
  if (
    !hasScheduledAt &&
    !hasEndAt &&
    !hasLocation &&
    !hasNotes &&
    !hasStatus
  ) {
    return errorResponse("Tidak ada perubahan pekerjaan yang diberikan.", 400);
  }

  const requestedStart = hasScheduledAt
    ? parseDateTime(body.scheduledAt)
    : undefined;
  const requestedEnd =
    body.endAt === null
      ? null
      : hasEndAt
        ? parseDateTime(body.endAt)
        : undefined;
  if (
    (hasScheduledAt && !requestedStart) ||
    (hasEndAt && body.endAt !== null && !requestedEnd)
  ) {
    return errorResponse("Jadwal pekerjaan tidak valid.", 400);
  }

  try {
    const existing = await prisma.job.findUnique({
      where: { id: body.jobId },
      select: { id: true, status: true, scheduledAt: true, endAt: true },
    });
    if (!existing) return errorResponse("Pekerjaan tidak ditemukan.", 404);

    const scheduleChanged = hasScheduledAt || hasEndAt;
    if (scheduleChanged && existing.status !== JobStatus.SCHEDULED) {
      return errorResponse(
        "Jadwal hanya dapat diubah sebelum pekerjaan dimulai.",
        409
      );
    }

    const scheduledAt = requestedStart ?? existing.scheduledAt;
    const endAt = hasEndAt ? (requestedEnd ?? null) : existing.endAt;
    if (endAt && endAt <= scheduledAt) {
      return errorResponse("Waktu selesai harus setelah waktu mulai.", 400);
    }

    if (scheduleChanged) {
      const conflict = await findScheduleConflict(
        scheduledAt,
        endAt,
        existing.id
      );
      if (conflict) {
        return errorResponse(
          `Jadwal bertabrakan dengan pekerjaan ${conflict.id}.`,
          409
        );
      }
    }

    const status = hasStatus ? (body.status as JobStatusValue) : undefined;
    if (status && !canTransitionJobStatus(existing.status, status)) {
      return errorResponse(
        `Perubahan status pekerjaan dari ${existing.status} ke ${status} tidak diizinkan.`,
        409
      );
    }

    if (status === JobStatus.DELIVERED && existing.status !== status) {
      const publishedFinalGallery = await prisma.gallery.findFirst({
        where: {
          jobId: existing.id,
          type: GalleryType.FINAL,
          status: GalleryStatus.PUBLISHED,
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
      where: { id: existing.id },
      data: {
        ...(requestedStart ? { scheduledAt: requestedStart } : {}),
        ...(hasEndAt ? { endAt } : {}),
        ...(hasLocation
          ? {
              location:
                typeof body.location === "string" && body.location.trim()
                  ? body.location.trim()
                  : null,
            }
          : {}),
        ...(hasNotes
          ? {
              notes:
                typeof body.notes === "string" && body.notes.trim()
                  ? body.notes.trim()
                  : null,
            }
          : {}),
        ...(status ? { status } : {}),
      },
      select: jobSelect,
    });

    return NextResponse.json(
      { success: true, message: "Pekerjaan berhasil diperbarui.", data: job },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memperbarui pekerjaan:", error);
    return errorResponse("Gagal memperbarui pekerjaan.", 500);
  }
}
