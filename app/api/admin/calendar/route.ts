import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@/src/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";
import { isJobStatus, type JobStatusValue } from "@/src/lib/jobStatuses";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/src/lib/adminSession";

function isAuthorized(request: NextRequest): boolean {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return Boolean(verifyAdminSessionToken(token));
}

function parseBoundary(value: string): Date | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
      ? date
      : null;
  }
  if (!/^\d{4}-\d{2}-\d{2}T.+(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) {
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

function getRange(searchParams: URLSearchParams) {
  const month = searchParams.get("month");
  const date = searchParams.get("date");
  const fromValue = searchParams.get("from");
  const toValue = searchParams.get("to");
  const selectorCount = [month, date, fromValue || toValue].filter(Boolean).length;

  if (selectorCount > 1 || Boolean(fromValue) !== Boolean(toValue)) {
    return null;
  }

  if (month) {
    const match = month.match(/^(\d{4})-(\d{2})$/);
    if (!match) return null;
    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    if (monthIndex < 0 || monthIndex > 11) return null;
    return {
      from: new Date(Date.UTC(year, monthIndex, 1)),
      to: new Date(Date.UTC(year, monthIndex + 1, 1)),
    };
  }

  if (date) {
    const from = parseBoundary(date);
    if (!from) return null;
    return {
      from,
      to: new Date(from.getTime() + 24 * 60 * 60 * 1000),
    };
  }

  if (fromValue && toValue) {
    const from = parseBoundary(fromValue);
    const to = parseBoundary(toValue);
    if (!from || !to || from >= to) return null;
    return { from, to };
  }

  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  return {
    from,
    to: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)),
  };
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return errorResponse("Sesi admin tidak valid.", 401);
  }

  const { searchParams } = new URL(request.url);
  const range = getRange(searchParams);
  if (!range) {
    return errorResponse(
      "Gunakan satu rentang yang valid: month=YYYY-MM, date=YYYY-MM-DD, atau from dan to.",
      400
    );
  }

  const rawStatus = searchParams.get("status");
  if (rawStatus && !isJobStatus(rawStatus)) {
    return errorResponse("Filter status pekerjaan tidak valid.", 400);
  }
  const serviceType = searchParams.get("serviceType");
  const page = Math.max(
    1,
    Number.parseInt(searchParams.get("page") ?? "1", 10) || 1
  );
  const pageSize = Math.min(
    500,
    Math.max(
      1,
      Number.parseInt(searchParams.get("pageSize") ?? "100", 10) || 100
    )
  );
  const where: Prisma.JobWhereInput = {
    ...(rawStatus ? { status: rawStatus as JobStatusValue } : {}),
    ...(serviceType ? { booking: { is: { serviceType } } } : {}),
    OR: [
      {
        scheduledAt: { lt: range.to },
        endAt: { gt: range.from },
      },
      {
        scheduledAt: { gte: range.from, lt: range.to },
        endAt: null,
      },
    ],
  };

  try {
    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        select: {
          id: true,
          scheduledAt: true,
          endAt: true,
          location: true,
          status: true,
          booking: {
            select: {
              id: true,
              customerName: true,
              serviceType: true,
              eventDate: true,
              phone: true,
            },
          },
        },
        orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.job.count({ where }),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Jadwal pekerjaan berhasil dimuat.",
        data: {
          range: {
            from: range.from.toISOString(),
            to: range.to.toISOString(),
          },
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
    console.error("Gagal mengambil jadwal kalender:", error);
    return errorResponse("Gagal mengambil jadwal kalender.", 500);
  }
}
