import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/src/lib/adminSession";

interface ProofRouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  request: NextRequest,
  context: ProofRouteContext
) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!verifyAdminSessionToken(token)) {
    return NextResponse.json(
      { error: "Sesi admin tidak valid." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    select: {
      proofBytes: true,
      proofName: true,
      proofType: true,
    },
  });

  if (!booking?.proofBytes) {
    return NextResponse.json(
      { error: "Bukti pembayaran tidak ditemukan." },
      { status: 404 }
    );
  }

  const bytes = new Uint8Array(booking.proofBytes);
  return new Response(bytes, {
    headers: {
      "Content-Type": booking.proofType || "application/octet-stream",
      "Content-Disposition": `inline; filename="${booking.proofName || "bukti-pembayaran"}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
