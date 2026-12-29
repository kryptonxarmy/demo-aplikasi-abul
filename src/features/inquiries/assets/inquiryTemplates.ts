import type { InquiryFormValues } from "../types/inquiry";

export function createInquiryMessage(values: InquiryFormValues) {
  if (values.service === "graduation") {
    return [
      "Hallo amora,",
      "Harap perkenalkan diri jika tanya pricelist ya🤩",
      "",
      `Nama : ${values.name}`,
      `Dari kampus : ${values.university}`,
      `pre/post/gradu : ${values.stage}`,
      `Tanggal : ${values.eventDate}`,
      `No. WA : ${values.phone}`,
      "",
      "Terima kasihhh",
    ].join("\n");
  }

  return [
    "Hallo amora",
    "Harap perkenalkan diri jika tanya pricelist ya🤩",
    "",
    `Nama : ${values.name}`,
    `Domisili : ${values.domicile}`,
    `Acara : ${values.event}`,
    `Tanggal : ${values.eventDate}`,
    `No. WA : ${values.phone}`,
    "",
    "Terima kasihhh",
  ].join("\n");
}
