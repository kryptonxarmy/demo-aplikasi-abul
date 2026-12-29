export type InquiryService =
  | "graduation"
  | "wedding"
  | "engagement"
  | "pre-wedding"
  | "others";

export type InquiryFormValues = {
  name: string;
  domicile: string;
  service: InquiryService;
  eventDate: string;
  phone: string;
  university: string;
  stage: string;
  event: string;
} & Record<string, string>;
