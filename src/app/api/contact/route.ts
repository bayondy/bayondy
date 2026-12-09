import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, hasAdminCredentials } from "@/lib/firebase-admin";
import {
  checkFirestoreUidRateLimit,
  readJsonBodyWithLimit,
} from "@/lib/server/requestGuards";
import { validateContactSubmission } from "@/lib/contact/validation";

function getRateLimitKey(req: Request, email: string): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const clientIp = forwarded ? forwarded.split(",")[0]?.trim() : "";
  const source = clientIp || email;
  return createHash("sha256").update(source).digest("hex").slice(0, 32);
}

export async function POST(req: Request) {
  const bodyResult = await readJsonBodyWithLimit(req, 16 * 1024);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { code: bodyResult.code, error: bodyResult.error },
      { status: bodyResult.status }
    );
  }

  const validation = validateContactSubmission(bodyResult.data);
  if (!validation.ok) {
    return NextResponse.json(
      {
        code: validation.code,
        field: validation.field,
        error: validation.code,
      },
      { status: 400 }
    );
  }

  if (!hasAdminCredentials()) {
    return NextResponse.json(
      {
        code: "CONTACT_STORAGE_UNCONFIGURED",
        error: "Contact message storage is not configured.",
      },
      { status: 503 }
    );
  }

  const db = getAdminDb();
  const rateKey = getRateLimitKey(req, validation.data.email);
  const allowed = await checkFirestoreUidRateLimit({
    db,
    scope: "contact_submit",
    uid: rateKey,
    maxRequests: 5,
    windowSeconds: 600,
  });

  if (!allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        error: "Too many messages sent recently. Please try again later.",
      },
      { status: 429 }
    );
  }

  try {
    const docRef = await db.collection("contactMessages").add({
      name: validation.data.name,
      email: validation.data.email,
      subjectType: validation.data.subjectType,
      subject: validation.data.subject,
      message: validation.data.message,
      lang: validation.data.lang,
      status: "new",
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true, id: docRef.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      {
        code: "CONTACT_SAVE_FAILED",
        error: "Unable to save your message right now.",
      },
      { status: 500 }
    );
  }
}
