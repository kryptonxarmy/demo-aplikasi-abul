import { JobStatus } from "@/src/generated/prisma/enums";

export type JobStatusValue = keyof typeof JobStatus;

const transitions: Record<JobStatusValue, readonly JobStatusValue[]> = {
  SCHEDULED: ["SHOOTING", "CANCELLED"],
  SHOOTING: ["PHOTO_UPLOADED", "CANCELLED"],
  PHOTO_UPLOADED: ["EDITING", "CANCELLED"],
  EDITING: ["DELIVERED", "CANCELLED"],
  DELIVERED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function isJobStatus(value: unknown): value is JobStatusValue {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(JobStatus, value)
  );
}

export function canTransitionJobStatus(
  current: JobStatusValue,
  next: JobStatusValue
): boolean {
  return current === next || transitions[current].includes(next);
}
