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

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Sesi admin tidak valid." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload transaksi tidak valid." },
      { status: 400 }
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    typeof (body as Record<string, unknown>).type !== "string" ||
    typeof (body as Record<string, unknown>).amount !== "string" ||
    typeof (body as Record<string, unknown>).occurredAt !== "string"
  ) {
    return NextResponse.json(
      { error: "Data transaksi tidak lengkap." },
      { status: 400 }
    );
  }

  const {
    type,
    amount,
    description,
    occurredAt,
  } = body as {
    type: string;
    amount: string;
    description?: string;
    occurredAt: string;
  };
  const numericAmount = Number(amount);
  const occurredDate = new Date(`${occurredAt}T00:00:00.000Z`);

  if (
    (type !== "in" && type !== "out") ||
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0 ||
    Number.isNaN(occurredDate.getTime())
  ) {
    return NextResponse.json(
      { error: "Jenis, nominal, atau tanggal transaksi tidak valid." },
      { status: 400 }
    );
  }

  try {
    const transaction = await prisma.transaction.create({
      data: {
        type,
        amount: numericAmount.toString(),
        description:
          typeof description === "string" && description.trim()
            ? description.trim()
            : null,
        occurredAt: occurredDate,
      },
    });

    return NextResponse.json({ id: transaction.id }, { status: 201 });
  } catch (error) {
    console.error("Gagal menyimpan transaksi:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan transaksi." },
      { status: 500 }
    );
  }
}
