import { NextRequest, NextResponse } from "next/server";
import { BookingStatus } from "@/src/generated/prisma/enums";
import { prisma } from "@/src/lib/prisma";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/src/lib/adminSession";

type BookingStatusValue = keyof typeof BookingStatus;

const bookingTransitions: Record<
  BookingStatusValue,
  readonly BookingStatusValue[]
> = {
  PENDING: ["WAITING_DP", "CONFIRMED", "CANCELLED"],
  WAITING_DP: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

const bookingSelect = {
  id: true,
  serviceType: true,
  customerName: true,
  phone: true,
  eventDate: true,
  details: true,
  totalPrice: true,
  dpAmount: true,
  proofName: true,
  proofType: true,
  proofSize: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  job: {
    select: {
      id: true,
      scheduledAt: true,
      status: true,
    },
  },
  transactions: {
    orderBy: { occurredAt: "desc" as const },
    select: {
      id: true,
      type: true,
      amount: true,
      status: true,
      description: true,
      occurredAt: true,
      verifiedAt: true,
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

function isBookingStatus(value: unknown): value is BookingStatusValue {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(BookingStatus, value)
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
  const bookingId = searchParams.get("id");

  try {
    if (bookingId) {
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        select: bookingSelect,
      });

      if (!booking) return errorResponse("Booking tidak ditemukan.", 404);

      return NextResponse.json(
        { success: true, message: "Detail booking berhasil dimuat.", data: booking },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const rawStatus = searchParams.get("status");
    if (rawStatus && !isBookingStatus(rawStatus)) {
      return errorResponse("Filter status booking tidak valid.", 400);
    }

    const query = searchParams.get("q")?.trim();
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
    const where = {
      ...(rawStatus ? { status: rawStatus as BookingStatusValue } : {}),
      ...(query
        ? {
            OR: [
              { customerName: { contains: query, mode: "insensitive" as const } },
              { phone: { contains: query } },
              { serviceType: { contains: query, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        select: bookingSelect,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.booking.count({ where }),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Daftar booking berhasil dimuat.",
        data: {
          items: bookings,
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
    console.error("Gagal mengambil data booking:", error);
    return errorResponse("Gagal mengambil data booking.", 500);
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
    return errorResponse("Payload booking tidak valid.", 400);
  }

  if (!isRecord(body) || typeof body.bookingId !== "string") {
    return errorResponse("ID booking tidak valid.", 400);
  }
  if (!isBookingStatus(body.status)) {
    return errorResponse("Status booking tidak valid.", 400);
  }

  const { bookingId, status } = body;

  try {
    const existing = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { id: true, status: true },
    });

    if (!existing) return errorResponse("Booking tidak ditemukan.", 404);
    if (
      existing.status !== status &&
      !bookingTransitions[existing.status].includes(status)
    ) {
      return errorResponse(
        `Perubahan status booking dari ${existing.status} ke ${status} tidak diizinkan.`,
        409
      );
    }

    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status },
      select: { id: true, status: true, updatedAt: true },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Status booking berhasil diperbarui.",
        data: booking,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memperbarui status booking:", error);
    return errorResponse("Gagal memperbarui status booking.", 500);
  }
}
