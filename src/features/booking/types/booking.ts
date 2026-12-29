export type BookingService =
  | "graduation"
  | "wedding"
  | "engagement"
  | "pre-wedding"
  | "others";

export type BookingFormValues = {
  service: BookingService;
  name: string;
  instagram: string;
  university: string;
  eventDate: string;
  eventTime: string;
  packageName: string;
  downPayment: string;
  location: string;
  phone: string;
  cppName: string;
  cpwName: string;
  shareloc: string;
  mua: string;
  decoration: string;
  mc: string;
  seserahan: string;
  entertainment: string;
  theme: string;
  note: string;
  responsiblePerson: string;
  institution: string;
  concept: string;
  personCount: string;
} & Record<string, string>;
