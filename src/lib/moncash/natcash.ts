import { MAX_MONCASH_AMOUNT_HTG, MAX_MONCASH_ORDER_ID_LENGTH } from "./validation";

const COURSE_ID_REGEX = /^[A-Za-z0-9_-]{1,128}$/;
export const NATCASH_TX_REF_REGEX = /^[A-Za-z0-9._-]{4,64}$/;

export function getNatCashMerchantNumber(): string {
  const configured =
    typeof process !== "undefined" ? process.env.NEXT_PUBLIC_NATCASH_NUMBER?.trim() : "";
  return configured || "+509 3813 3150";
}

export function normalizeNatCashPhone(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/[\s().-]/g, "");
  if (!cleaned) return null;

  const digits = cleaned.startsWith("+") ? cleaned.slice(1) : cleaned;
  if (!/^\d{8,15}$/.test(digits)) {
    return null;
  }

  // Normaliser un numéro haïtien à 8 chiffres (ex. 38133150 -> +50938133150)
  if (digits.length === 8) {
    return `+509${digits}`;
  }
  return `+${digits}`;
}

export function createNatCashOrderId(courseId?: string): string {
  const safePrefix = (courseId || "cmd")
    .replace(/[^A-Za-z0-9_-]/g, "")
    .slice(0, 20);
  const ts = Date.now().toString(36);
  const rand =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 8)
      : Math.random().toString(36).slice(2, 10);

  return `nat_${safePrefix || "cmd"}_${ts}_${rand}`.slice(0, MAX_MONCASH_ORDER_ID_LENGTH);
}

export interface ValidatedNatCashCreateInput {
  amount: number;
  courseId: string;
  senderPhone: string;
  transactionRef: string;
}

export type NatCashValidationResult =
  | { ok: true; data: ValidatedNatCashCreateInput }
  | { ok: false; status: number; code: string; error: string };

export function validateNatCashCreateInput(rawBody: unknown): NatCashValidationResult {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_PAYLOAD",
      error: "Kò rekèt la pa valid.",
    };
  }

  const body = rawBody as Record<string, unknown>;

  const amount = body.amount;
  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    !Number.isInteger(amount) ||
    amount <= 0 ||
    amount > MAX_MONCASH_AMOUNT_HTG
  ) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_AMOUNT",
      error: "Montan an dwe yon nonb antye pozitif an HTG.",
    };
  }

  const courseId = typeof body.courseId === "string" ? body.courseId.trim() : "";
  if (!COURSE_ID_REGEX.test(courseId)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_COURSE_ID",
      error: "Fòmasyon an obligatwa pou peman sa a.",
    };
  }

  const senderPhone = normalizeNatCashPhone(body.senderPhone);
  if (!senderPhone) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_PHONE",
      error: "Nimewo telefòn NatCash la pa valid.",
    };
  }

  const rawRef =
    typeof body.transactionRef === "string" ? body.transactionRef.trim() : "";
  if (!NATCASH_TX_REF_REGEX.test(rawRef)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_TRANSACTION_REF",
      error: "Referans tranzaksyon NatCash la pa valid (4 a 64 karaktè).",
    };
  }

  return {
    ok: true,
    data: {
      amount,
      courseId,
      senderPhone,
      transactionRef: rawRef,
    },
  };
}
