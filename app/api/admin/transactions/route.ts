import { NextRequest, NextResponse } from "next/server";
import {
  PaymentStatus,
  TransactionType,
} from "@/src/generated/prisma/enums";
import { prisma } from "@/src/lib/prisma";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/src/lib/adminSession";

type PaymentStatusValue = keyof typeof PaymentStatus;
type TransactionTypeValue = keyof typeof TransactionType;

const transactionSelect = {
  id: true,
  bookingId: true,
  type: true,
  amount: true,
  status: true,
  description: true,
  paymentMethod: true,
  referenceCode: true,
  occurredAt: true,
  verifiedAt: true,
  createdAt: true,
  booking: {
    select: {
      id: true,
      customerName: true,
      serviceType: true,
      proofName: true,
      proofSize: true,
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

function isTransactionType(value: unknown): value is TransactionTypeValue {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(TransactionType, value)
  );
}

function isPaymentStatus(value: unknown): value is PaymentStatusValue {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(PaymentStatus, value)
  );
}

function parseAmount(value: unknown): string | null {
  const amount = typeof value === "number" ? String(value) : value;
  if (
    typeof amount !== "string" ||
    !/^\d{1,10}(?:\.\d{1,2})?$/.test(amount) ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) <= 0
  ) {
    return null;
  }
  return amount;
}

function parseOccurredAt(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
      ? date
      : null;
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

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return errorResponse("Sesi admin tidak valid.", 401);
  }

  const { searchParams } = new URL(request.url);
  const bookingId = searchParams.get("bookingId");
  const rawStatus = searchParams.get("status");
  const rawType = searchParams.get("type");
  if (rawStatus && !isPaymentStatus(rawStatus)) {
    return errorResponse("Filter status pembayaran tidak valid.", 400);
  }
  if (rawType && !isTransactionType(rawType)) {
    return errorResponse("Filter jenis transaksi tidak valid.", 400);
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
  const where = {
    ...(bookingId ? { bookingId } : {}),
    ...(rawStatus ? { status: rawStatus as PaymentStatusValue } : {}),
    ...(rawType ? { type: rawType as TransactionTypeValue } : {}),
  };

  try {
    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        select: transactionSelect,
        orderBy: [{ occurredAt: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.transaction.count({ where }),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Daftar transaksi berhasil dimuat.",
        data: {
          items: transactions,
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
    console.error("Gagal mengambil transaksi:", error);
    return errorResponse("Gagal mengambil transaksi.", 500);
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
    return errorResponse("Payload transaksi tidak valid.", 400);
  }

  if (!isRecord(body) || !isTransactionType(body.type)) {
    return errorResponse("Jenis transaksi tidak valid.", 400);
  }

  const amount = parseAmount(body.amount);
  const occurredAt =
    body.occurredAt === undefined
      ? new Date()
      : parseOccurredAt(body.occurredAt);
  if (!amount || !occurredAt) {
    return errorResponse("Nominal atau tanggal transaksi tidak valid.", 400);
  }

  const bookingId =
    typeof body.bookingId === "string" && body.bookingId.trim()
      ? body.bookingId.trim()
      : null;
  if (body.type !== TransactionType.OTHER && !bookingId) {
    return errorResponse(
      "Transaksi DP, pelunasan, dan refund harus terhubung ke booking.",
      400
    );
  }

  const optionalFields = [
    ["description", 1000],
    ["paymentMethod", 100],
    ["referenceCode", 150],
  ] as const;
  for (const [field, maxLength] of optionalFields) {
    const value = body[field];
    if (
      value !== undefined &&
      value !== null &&
      (typeof value !== "string" || value.length > maxLength)
    ) {
      return errorResponse(`Data ${field} tidak valid.`, 400);
    }
  }

  try {
    if (bookingId) {
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        select: { id: true },
      });
      if (!booking) return errorResponse("Booking tidak ditemukan.", 404);
    }

    const transaction = await prisma.transaction.create({
      data: {
        bookingId,
        type: body.type,
        amount,
        status: PaymentStatus.PENDING,
        description:
          typeof body.description === "string" && body.description.trim()
            ? body.description.trim()
            : null,
        paymentMethod:
          typeof body.paymentMethod === "string" &&
          body.paymentMethod.trim()
            ? body.paymentMethod.trim()
            : null,
        referenceCode:
          typeof body.referenceCode === "string" &&
          body.referenceCode.trim()
            ? body.referenceCode.trim()
            : null,
        occurredAt,
      },
      select: transactionSelect,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Transaksi berhasil dicatat untuk diverifikasi.",
        data: transaction,
      },
      { status: 201, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal menyimpan transaksi:", error);
    return errorResponse("Gagal menyimpan transaksi.", 500);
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
    return errorResponse("Payload verifikasi transaksi tidak valid.", 400);
  }

  if (
    !isRecord(body) ||
    typeof body.transactionId !== "string" ||
    !isPaymentStatus(body.status) ||
    body.status === PaymentStatus.PENDING
  ) {
    return errorResponse(
      "ID transaksi dan status VERIFIED atau REJECTED wajib diisi.",
      400
    );
  }

  try {
    const existing = await prisma.transaction.findUnique({
      where: { id: body.transactionId },
      select: {
        id: true,
        type: true,
        status: true,
        booking: {
          select: {
            id: true,
            proofName: true,
            proofSize: true,
          },
        },
      },
    });
    if (!existing) return errorResponse("Transaksi tidak ditemukan.", 404);
    if (existing.status !== PaymentStatus.PENDING) {
      return errorResponse(
        "Hanya transaksi pending yang dapat diverifikasi.",
        409
      );
    }
    if (
      existing.type === TransactionType.DP &&
      body.status === PaymentStatus.VERIFIED &&
      (!existing.booking?.proofName || !existing.booking.proofSize)
    ) {
      return errorResponse(
        "Bukti pembayaran DP belum tersedia untuk diverifikasi.",
        409
      );
    }

    const transaction = await prisma.transaction.update({
      where: { id: existing.id },
      data: {
        status: body.status,
        verifiedAt:
          body.status === PaymentStatus.VERIFIED ? new Date() : null,
      },
      select: transactionSelect,
    });

    return NextResponse.json(
      {
        success: true,
        message:
          body.status === PaymentStatus.VERIFIED
            ? "Pembayaran berhasil diverifikasi."
            : "Pembayaran ditolak.",
        data: transaction,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memverifikasi transaksi:", error);
    return errorResponse("Gagal memverifikasi transaksi.", 500);
  }
}
