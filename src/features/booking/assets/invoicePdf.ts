import type { BookingFormValues } from "../types/booking";

function formatDate(date: string): string {
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00.000Z`));
}

function getCustomerName(values: BookingFormValues): string {
  if (values.service === "graduation") return values.name;
  if (values.service === "others") return values.responsiblePerson;
  return `${values.cppName} & ${values.cpwName}`;
}

function getInvoiceDetails(values: BookingFormValues): string[] {
  if (values.service === "graduation") {
    return [
      `Universitas: ${values.university}`,
      `Paket: ${values.packageName}`,
      `Lokasi: ${values.location}`,
    ];
  }

  if (values.service === "others") {
    return [
      `Instansi: ${values.institution}`,
      `Konsep Foto: ${values.concept}`,
      `Jumlah Personal: ${values.personCount}`,
      `Lokasi: ${values.location}`,
    ];
  }

  return [
    `Nama CPP: ${values.cppName}`,
    `Nama CPW: ${values.cpwName}`,
    `Paket: ${values.packageName}`,
    `Instagram: ${values.instagram}`,
  ];
}

export async function createInvoicePdf(
  values: BookingFormValues,
  bookingId: string
): Promise<File> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const invoiceNumber = `AMORA-${bookingId.slice(-8).toUpperCase()}`;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("AMORA GALERI", 20, 24);
  doc.setFontSize(12);
  doc.text("INVOICE DOWN PAYMENT", 20, 34);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`No. Invoice: ${invoiceNumber}`, 20, 46);
  doc.text(`Tanggal: ${formatDate(new Date().toISOString().slice(0, 10))}`, 20, 52);
  doc.text(`Layanan: ${values.service}`, 20, 58);
  doc.text(`Nama Client: ${getCustomerName(values)}`, 20, 64);
  doc.text(`Tanggal Acara: ${formatDate(values.eventDate)}`, 20, 70);
  doc.text(`Waktu: ${values.eventTime || "-"}`, 20, 76);

  let y = 88;
  getInvoiceDetails(values).forEach((line) => {
    doc.text(line, 20, y);
    y += 6;
  });

  doc.setDrawColor(180);
  doc.line(20, y + 4, 190, y + 4);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("DOWN PAYMENT", 20, y + 16);
  doc.text(`Rp ${values.downPayment}`, 190, y + 16, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    "Invoice ini dibuat otomatis dari data booking client.",
    20,
    280
  );
  doc.text(
    "Bukti transfer wajib dikirim bersamaan dengan invoice ini.",
    20,
    286
  );

  const blob = doc.output("blob");
  return new File([blob], `invoice-${invoiceNumber}.pdf`, {
    type: "application/pdf",
  });
}
