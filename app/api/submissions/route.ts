import { prisma } from "@/src/lib/prisma";
import {
  BookingStatus,
  TransactionType,
} from "@/src/generated/prisma/enums";
import type { BookingFormValues } from "@/src/features/booking/types/booking";
import type { InquiryFormValues } from "@/src/features/inquiries/types/inquiry";

const BOOKING_SERVICES = [
  "graduation",
  "wedding",
  "engagement",
  "pre-wedding",
  "others",
] as const;

const BOOKING_FIELDS = [
  "service",
  "name",
  "instagram",
  "university",
  "eventDate",
  "eventTime",
  "packageName",
  "downPayment",
  "location",
  "phone",
  "cppName",
  "cpwName",
  "shareloc",
  "mua",
  "decoration",
  "mc",
  "seserahan",
  "entertainment",
  "theme",
  "note",
  "responsiblePerson",
  "institution",
  "concept",
  "personCount",
] as const;

const INQUIRY_FIELDS = [
  "name",
  "domicile",
  "service",
  "eventDate",
  "phone",
  "university",
  "stage",
  "event",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBookingValues(value: unknown): value is BookingFormValues {
  if (!isRecord(value)) return false;
  if (
    typeof value.service !== "string" ||
    !BOOKING_SERVICES.some((service) => service === value.service)
  ) {
    return false;
  }

  return BOOKING_FIELDS.every((field) => typeof value[field] === "string");
}

function isInquiryValues(value: unknown): value is InquiryFormValues {
  if (!isRecord(value)) return false;
  if (
    typeof value.service !== "string" ||
    !BOOKING_SERVICES.some((service) => service === value.service)
  ) {
    return false;
  }

  return INQUIRY_FIELDS.every((field) => typeof value[field] === "string");
}

function toUtcDate(date: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getBookingError(values: BookingFormValues): string | null {
  const eventDate = toUtcDate(values.eventDate);
  if (!eventDate) return "Tanggal acara tidak valid.";

  if (
    !/^\d{1,10}(?:\.\d{1,2})?$/.test(values.downPayment) ||
    !Number.isFinite(Number(values.downPayment)) ||
    Number(values.downPayment) <= 0
  ) {
    return "Down payment harus berupa nominal positif yang valid.";
  }

  if (values.service === "graduation") {
    if (
      !values.name ||
      !values.university ||
      !values.packageName ||
      !values.downPayment ||
      !values.location ||
      !values.phone
    ) {
      return "Lengkapi seluruh field booking graduation.";
    }
  } else if (values.service === "others") {
    if (
      !values.responsiblePerson ||
      !values.institution ||
      !values.concept ||
      !values.personCount ||
      !values.phone ||
      !values.downPayment ||
      !values.location
    ) {
      return "Lengkapi seluruh field booking others.";
    }
  } else if (
    !values.cppName ||
    !values.cpwName ||
    !values.packageName ||
    !values.downPayment
  ) {
    return "Lengkapi nama CPP, nama CPW, paket, dan down payment.";
  }

  return null;
}

function getInquiryError(values: InquiryFormValues): string | null {
  if (!toUtcDate(values.eventDate)) return "Tanggal acara tidak valid.";
  if (!values.name || !values.phone) return "Nama dan nomor WhatsApp wajib diisi.";

  if (values.service === "graduation") {
    if (!values.university || !values.stage) {
      return "Lengkapi kampus dan tahap graduation.";
    }
  } else if (!values.domicile || !values.event) {
    return "Lengkapi domisili dan jenis acara.";
  }

  return null;
}

function getBookingCustomerName(values: BookingFormValues): string {
  if (values.service === "graduation") return values.name;
  if (values.service === "others") return values.responsiblePerson;
  return `${values.cppName} & ${values.cpwName}`;
}

async function createBookingFromFormData(
  request: Request
): Promise<Response> {
  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return Response.json(
      { error: "Data booking multipart tidak valid." },
      { status: 400 }
    );
  }

  const valuesRaw = formData.get("values");
  const proof = formData.get("proof");

  if (typeof valuesRaw !== "string" || !(proof instanceof File)) {
    return Response.json(
      { error: "Data booking atau bukti pembayaran tidak lengkap." },
      { status: 400 }
    );
  }

  let values: unknown;
  try {
    values = JSON.parse(valuesRaw);
  } catch {
    return Response.json(
      { error: "Detail booking tidak valid." },
      { status: 400 }
    );
  }

  if (!isBookingValues(values)) {
    return Response.json(
      { error: "Data booking tidak valid." },
      { status: 400 }
    );
  }

  const validationError = getBookingError(values);
  if (validationError) {
    return Response.json({ error: validationError }, { status: 400 });
  }

  const eventDate = toUtcDate(values.eventDate);
  if (!eventDate) {
    return Response.json({ error: "Tanggal acara tidak valid." }, { status: 400 });
  }

  if (proof.size > 10 * 1024 * 1024) {
    return Response.json(
      { error: "Bukti pembayaran maksimal 10 MB." },
      { status: 400 }
    );
  }

  if (
    !proof.type.startsWith("image/") &&
    proof.type !== "application/pdf"
  ) {
    return Response.json(
      { error: "Bukti pembayaran harus berupa gambar atau PDF." },
      { status: 400 }
    );
  }

  try {
    const proofBytes = new Uint8Array(await proof.arrayBuffer());
    const booking = await prisma.booking.create({
      data: {
        serviceType: values.service,
        customerName: getBookingCustomerName(values),
        phone: values.phone,
        eventDate,
        details: values,
        dpAmount: values.downPayment,
        proofBytes,
        proofName: proof.name,
        proofType: proof.type,
        proofSize: proof.size,
        status: BookingStatus.PENDING,
        transactions: {
          create: {
            type: TransactionType.DP,
            amount: values.downPayment,
            description: "Bukti pembayaran DP dari pengajuan booking",
          },
        },
      },
    });

    return Response.json({ id: booking.id }, { status: 201 });
  } catch (error) {
    console.error("Gagal menyimpan booking beserta bukti:", error);
    return Response.json(
      { error: "Gagal menyimpan booking dan bukti pembayaran." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    return createBookingFromFormData(request);
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  if (!isRecord(body)) {
    return Response.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  if (body.kind === "inquiry") {
    if (!isInquiryValues(body.values)) {
      return Response.json(
        { error: "Data tanya-tanya tidak valid." },
        { status: 400 }
      );
    }

    const validationError = getInquiryError(body.values);
    if (validationError) {
      return Response.json({ error: validationError }, { status: 400 });
    }

    const eventDate = toUtcDate(body.values.eventDate);
    if (!eventDate) {
      return Response.json({ error: "Tanggal acara tidak valid." }, { status: 400 });
    }

    try {
      const inquiry = await prisma.inquiry.create({
        data: {
          name: body.values.name,
          phone: body.values.phone,
          serviceType: body.values.service,
          eventDate,
          details: body.values,
          status: "new",
        },
      });

      return Response.json({ id: inquiry.id }, { status: 201 });
    } catch (error) {
      console.error("Gagal menyimpan tanya-tanya:", error);
      return Response.json(
        { error: "Gagal menyimpan tanya-tanya ke database." },
        { status: 500 }
      );
    }
  }

  return Response.json({ error: "Jenis submission tidak valid." }, { status: 400 });
}
