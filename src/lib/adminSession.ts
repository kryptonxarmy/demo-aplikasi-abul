import {
  createHmac,
  timingSafeEqual,
  type BinaryToTextEncoding,
} from "node:crypto";

export const ADMIN_SESSION_COOKIE = "amora_admin_session";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8;

interface AdminSessionPayload {
  email: string;
  expiresAt: number;
}

function getSecret(): string {
  const secret = process.env.ADMIN_AUTH_SECRET;
  if (!secret) {
    throw new Error("ADMIN_AUTH_SECRET belum dikonfigurasi.");
  }
  return secret;
}

function sign(value: string): string {
  return createHmac("sha256", getSecret()).update(value).digest("base64url");
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

export function createAdminSessionToken(email: string): string {
  const payload: AdminSessionPayload = {
    email,
    expiresAt: Date.now() + ADMIN_SESSION_MAX_AGE * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString(
    "base64url" as BinaryToTextEncoding
  );
  return `${encoded}.${sign(encoded)}`;
}

export function verifyAdminSessionToken(
  token?: string,
  now = Date.now()
): AdminSessionPayload | null {
  if (!token) return null;

  try {
    const [encoded, signature] = token.split(".");
    if (!encoded || !signature || !safeEqual(signature, sign(encoded))) {
      return null;
    }

    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<AdminSessionPayload>;

    if (
      typeof payload.email !== "string" ||
      typeof payload.expiresAt !== "number" ||
      payload.expiresAt <= now
    ) {
      return null;
    }

    return { email: payload.email, expiresAt: payload.expiresAt };
  } catch {
    return null;
  }
}

export function verifyAdminCredentials(
  email: string,
  password: string
): boolean {
  const configuredEmail = process.env.ADMIN_EMAIL;
  const configuredPassword = process.env.ADMIN_PASSWORD;

  if (!configuredEmail || !configuredPassword) return false;
  return (
    safeEqual(email, configuredEmail) &&
    safeEqual(password, configuredPassword)
  );
}
