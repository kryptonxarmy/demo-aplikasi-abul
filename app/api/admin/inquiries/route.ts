import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/src/lib/adminSession";

function isAuthorized(request: NextRequest): boolean {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return Boolean(verifyAdminSessionToken(token));
}

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, message, error: message },
    { status, headers: { "Cache-Control": "private, no-store" } }
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return errorResponse("Sesi admin tidak valid.", 401);
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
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
    ...(status ? { status } : {}),
    ...(query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" as const } },
            { phone: { contains: query } },
            { serviceType: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  try {
    const [inquiries, total] = await Promise.all([
      prisma.inquiry.findMany({
        where,
        select: {
          id: true,
          name: true,
          phone: true,
          serviceType: true,
          eventDate: true,
          details: true,
          status: true,
          unlockedAt: true,
          unlockToken: true,
          unlockExpiresAt: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.inquiry.count({ where }),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Daftar inquiry berhasil dimuat.",
        data: {
          items: inquiries,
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
    console.error("Gagal mengambil inquiry:", error);
    return errorResponse("Gagal mengambil inquiry.", 500);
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
    return errorResponse("Payload perubahan inquiry tidak valid.", 400);
  }

  if (
    !isRecord(body) ||
    typeof body.inquiryId !== "string" ||
    typeof body.status !== "string"
  ) {
    return errorResponse("ID inquiry dan status wajib diisi.", 400);
  }

  const inquiryId = body.inquiryId.trim();
  const status = body.status.trim();
  if (
    !inquiryId ||
    !/^[a-zA-Z0-9 _-]{1,40}$/.test(status)
  ) {
    return errorResponse("ID inquiry atau status tidak valid.", 400);
  }

  try {
    const existing = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
      select: { id: true },
    });
    if (!existing) return errorResponse("Inquiry tidak ditemukan.", 404);

    const inquiry = await prisma.inquiry.update({
      where: { id: inquiryId },
      data: { status },
      select: { id: true, status: true, updatedAt: true },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Status inquiry berhasil diperbarui.",
        data: inquiry,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memperbarui status inquiry:", error);
    return errorResponse("Gagal memperbarui status inquiry.", 500);
  }
}
