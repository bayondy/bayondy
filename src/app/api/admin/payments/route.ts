import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/requireAdmin";
import { writeAdminLog } from "@/lib/admin/adminLog";
import { isValidCourseDocId } from "@/lib/admin/courseDeletion";
import { chunkArray, validateClearPaymentsBody } from "@/lib/admin/paymentDeletion";
import { getAdminDb, hasAdminCredentials } from "@/lib/firebase-admin";
import { parsePositiveIntLimit, readJsonBodyWithLimit } from "@/lib/server/requestGuards";

import {
  fulfillPaidOrderTransaction,
  markFailedOrderTransaction,
} from "@/lib/moncash/fulfillment";

// GET /api/admin/payments?limit=50&startAfter=<docId>
export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  if (!hasAdminCredentials()) {
    return NextResponse.json({ error: "Konfigirasyon sèvè a enkonplè." }, { status: 503 });
  }

  const db = getAdminDb();
  const url = new URL(req.url);
  const pageSize = parsePositiveIntLimit(url.searchParams.get("limit"), 50, 50);
  const startAfter = url.searchParams.get("startAfter");

  try {
    let query = db.collection("payments").orderBy("createdAt", "desc").limit(pageSize);

    if (isValidCourseDocId(startAfter)) {
      const cursorDoc = await db.collection("payments").doc(startAfter.trim()).get();
      if (cursorDoc.exists) {
        query = query.startAfter(cursorDoc);
      }
    }

    const snap = await query.get();

    const courseIds = Array.from(
      new Set(
        snap.docs
          .map((doc) => doc.data().courseId)
          .filter((cid): cid is string => isValidCourseDocId(cid))
      )
    );

    const courseTitles = new Map<string, string>();
    if (courseIds.length > 0) {
      const courseSnaps = await db.getAll(
        ...courseIds.map((cid) => db.collection("courses").doc(cid))
      );
      for (const cSnap of courseSnaps) {
        if (cSnap.exists) {
          const title = cSnap.data()?.title;
          if (typeof title === "string" && title.trim()) {
            courseTitles.set(cSnap.id, title.trim());
          }
        }
      }
    }

    const payments = snap.docs.map((doc) => {
      const d = doc.data();
      const courseId = typeof d.courseId === "string" ? d.courseId : "";
      return {
        id: doc.id,
        uid: d.uid ?? "",
        courseId,
        courseTitle: courseTitles.get(courseId) ?? null,
        amount: d.amount ?? 0,
        currency: d.currency ?? "",
        method: d.method ?? "",
        status: d.status ?? "",
        merchantReference: d.merchantReference ?? "",
        senderPhone: typeof d.senderPhone === "string" ? d.senderPhone : null,
        createdAt: d.createdAt?.toDate?.()?.toISOString() ?? null,
        paidAt: d.paidAt?.toDate?.()?.toISOString() ?? null,
      };
    });

    const nextCursor =
      snap.docs.length === pageSize ? snap.docs[snap.docs.length - 1].id : null;

    return NextResponse.json({ payments, nextCursor });
  } catch {
    return NextResponse.json({ error: "Erè sèvè." }, { status: 500 });
  }
}

// PATCH /api/admin/payments — konfime oswa refize yon peman an atant (egz. NatCash)
export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  if (!hasAdminCredentials()) {
    return NextResponse.json({ error: "Konfigirasyon sèvè a enkonplè." }, { status: 503 });
  }

  const bodyResult = await readJsonBodyWithLimit(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
  }

  const body = bodyResult.data;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const paymentId = typeof b.paymentId === "string" ? b.paymentId.trim() : "";
  const action = b.action;

  if (!isValidCourseDocId(paymentId)) {
    return NextResponse.json({ error: "paymentId invalide." }, { status: 400 });
  }
  if (action !== "confirm" && action !== "reject") {
    return NextResponse.json({ error: 'action: "confirm" ou "reject" requis.' }, { status: 400 });
  }

  try {
    const db = getAdminDb();
    const paymentRef = db.collection("payments").doc(paymentId);
    const snap = await paymentRef.get();

    if (!snap.exists) {
      return NextResponse.json({ error: "Paiement introuvable." }, { status: 404 });
    }

    const data = snap.data() as {
      amount?: number;
      merchantReference?: string;
      method?: string;
      status?: string;
    };

    if (action === "confirm") {
      const fulfilled = await fulfillPaidOrderTransaction({
        db,
        paymentRef,
        reference: data.merchantReference || paymentId,
        amount: typeof data.amount === "number" ? data.amount : null,
        completedAt: new Date().toISOString(),
      });

      if (fulfilled.outcome === "not_found") {
        return NextResponse.json({ error: "Paiement introuvable." }, { status: 404 });
      }
      if (fulfilled.outcome === "amount_mismatch") {
        return NextResponse.json({ error: "Montant invalide sur ce paiement." }, { status: 400 });
      }

      await writeAdminLog(
        auth.user.uid,
        "payment.confirm",
        { type: "payment", id: paymentId },
        `Paiement confirmé (${data.method || "payment"} · ${paymentId})`
      );

      return NextResponse.json({
        ok: true,
        paymentId,
        status: "paid",
        paidAt: new Date().toISOString(),
      });
    }

    const rejectOutcome = await markFailedOrderTransaction({
      db,
      paymentRef,
      failureReason: "ADMIN_REJECTED",
    });

    if (rejectOutcome === "already_paid") {
      return NextResponse.json(
        { error: "Ce paiement est déjà confirmé." },
        { status: 409 }
      );
    }

    await writeAdminLog(
      auth.user.uid,
      "payment.reject",
      { type: "payment", id: paymentId },
      `Paiement refusé (${data.method || "payment"} · ${paymentId})`
    );

    return NextResponse.json({
      ok: true,
      paymentId,
      status: "failed",
    });
  } catch {
    return NextResponse.json({ error: "Erè sèvè." }, { status: 500 });
  }
}

// DELETE /api/admin/payments — efase tout istwa tranzaksyon yo (admin sèlman)
export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  if (!hasAdminCredentials()) {
    return NextResponse.json({ error: "Konfigirasyon sèvè a enkonplè." }, { status: 503 });
  }

  const bodyResult = await readJsonBodyWithLimit(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ error: bodyResult.error }, { status: bodyResult.status });
  }
  const body = bodyResult.data;

  const validation = validateClearPaymentsBody(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: validation.status });
  }

  try {
    const db = getAdminDb();
    const snap = await db.collection("payments").select().get();

    if (snap.empty) {
      return NextResponse.json({ ok: true, deletedCount: 0 });
    }

    const refs = snap.docs.map((doc) => doc.ref);
    for (const batchRefs of chunkArray(refs, 450)) {
      const batch = db.batch();
      for (const ref of batchRefs) {
        batch.delete(ref);
      }
      await batch.commit();
    }

    await writeAdminLog(
      auth.user.uid,
      "payments.clear",
      { type: "payment", id: "all" },
      `Historique des transactions supprimé (${snap.size} transaction(s))`
    );

    return NextResponse.json({ ok: true, deletedCount: snap.size });
  } catch {
    return NextResponse.json({ error: "Erè sèvè." }, { status: 500 });
  }
}
