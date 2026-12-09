export const CONTACT_SUBJECT_IDS = [
  "formation",
  "paiement",
  "inscription",
  "autre",
] as const;

export type ContactSubjectId = (typeof CONTACT_SUBJECT_IDS)[number];

export const MAX_CONTACT_NAME_LENGTH = 100;
export const MAX_CONTACT_EMAIL_LENGTH = 160;
export const MAX_CONTACT_SUBJECT_LENGTH = 160;
export const MAX_CONTACT_MESSAGE_LENGTH = 2000;
export const MIN_CONTACT_MESSAGE_LENGTH = 10;

export interface ContactSubmissionInput {
  name: string;
  email: string;
  subjectType: ContactSubjectId;
  subject: string;
  message: string;
  lang?: "fr" | "kr";
}

export type ContactValidationField = "name" | "email" | "subject" | "message";

export type ContactValidationResult =
  | {
      ok: true;
      data: {
        name: string;
        email: string;
        subjectType: ContactSubjectId;
        subject: string;
        message: string;
        lang: "fr" | "kr";
      };
    }
  | {
      ok: false;
      field: ContactValidationField;
      code:
        | "NAME_REQUIRED"
        | "NAME_TOO_LONG"
        | "EMAIL_INVALID"
        | "SUBJECT_TOO_LONG"
        | "MESSAGE_TOO_SHORT"
        | "MESSAGE_TOO_LONG";
    };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isContactSubjectId(value: unknown): value is ContactSubjectId {
  return (
    typeof value === "string" &&
    (CONTACT_SUBJECT_IDS as readonly string[]).includes(value)
  );
}

export function normalizeContactField(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

export function validateContactSubmission(raw: unknown): ContactValidationResult {
  const input =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};

  const name = normalizeContactField(input.name);
  if (name.length < 2) {
    return { ok: false, field: "name", code: "NAME_REQUIRED" };
  }
  if (name.length > MAX_CONTACT_NAME_LENGTH) {
    return { ok: false, field: "name", code: "NAME_TOO_LONG" };
  }

  const email = normalizeContactField(input.email).toLowerCase();
  if (
    !email ||
    email.length > MAX_CONTACT_EMAIL_LENGTH ||
    !EMAIL_PATTERN.test(email)
  ) {
    return { ok: false, field: "email", code: "EMAIL_INVALID" };
  }

  const subjectType: ContactSubjectId = isContactSubjectId(input.subjectType)
    ? input.subjectType
    : "autre";

  const subject = normalizeContactField(input.subject);
  if (subject.length > MAX_CONTACT_SUBJECT_LENGTH) {
    return { ok: false, field: "subject", code: "SUBJECT_TOO_LONG" };
  }

  const message = normalizeContactField(input.message);
  if (message.length < MIN_CONTACT_MESSAGE_LENGTH) {
    return { ok: false, field: "message", code: "MESSAGE_TOO_SHORT" };
  }
  if (message.length > MAX_CONTACT_MESSAGE_LENGTH) {
    return { ok: false, field: "message", code: "MESSAGE_TOO_LONG" };
  }

  const lang = input.lang === "kr" ? "kr" : "fr";

  return {
    ok: true,
    data: {
      name,
      email,
      subjectType,
      subject,
      message,
      lang,
    },
  };
}
