import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/src/lib/adminSession";

interface UnlockRouteContext {
  params: Promise<{ id: string }>;
}

function isAuthorized(request: NextRequest): boolean {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return Boolean(verifyAdminSessionToken(token));
}

export async function POST(
  request: NextRequest,
  context: UnlockRouteContext
) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Sesi admin tidak valid." },
      { status: 401 }
    );
  }

  const { id } = await context.params;

  try {
    const existing = await prisma.inquiry.findUnique({
      where: { id },
      select: { unlockedAt: true, unlockToken: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Data tanya-tanya tidak ditemukan." },
        { status: 404 }
      );
    }

    const inquiry = await prisma.inquiry.update({
      where: { id },
      data: {
        unlockedAt: existing.unlockedAt ?? new Date(),
        unlockToken: existing.unlockToken ?? randomUUID(),
      },
      select: {
        id: true,
        unlockedAt: true,
        unlockToken: true,
      },
    });

    return NextResponse.json({
      id: inquiry.id,
      unlockedAt: inquiry.unlockedAt?.toISOString(),
      unlockToken: inquiry.unlockToken,
    });
  } catch (error) {
    console.error("Gagal unlock inquiry:", error);
    return NextResponse.json(
      { error: "Gagal membuka halaman pricelist client." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: UnlockRouteContext
) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Sesi admin tidak valid." },
      { status: 401 }
    );
  }

  const { id } = await context.params;

  try {
    const revoked = await prisma.inquiry.updateMany({
      where: { id },
      data: {
        unlockedAt: null,
        unlockToken: null,
        unlockExpiresAt: null,
      },
    });

    if (revoked.count === 0) {
      return NextResponse.json(
        { error: "Data tanya-tanya tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Akses pricelist inquiry berhasil dicabut.",
    });
  } catch (error) {
    console.error("Gagal mencabut akses inquiry:", error);
    return NextResponse.json(
      { error: "Gagal mencabut akses pricelist client." },
      { status: 500 }
    );
  }
}
