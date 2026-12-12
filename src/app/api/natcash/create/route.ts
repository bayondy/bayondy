import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminAuth, getAdminDb, hasAdminCredentials } from "@/lib/firebase-admin";
import {
  createNatCashOrderId,
  validateNatCashCreateInput,
} from "@/lib/moncash/natcash";
import {
  MAX_MONCASH_AMOUNT_HTG,
  resolveCheckoutLocale,
} from "@/lib/moncash/validation";
import {
  checkFirestoreUidRateLimit,
  readJsonBodyWithLimit,
} from "@/lib/server/requestGuards";

export async function POST(req: NextRequest) {
  // 1. Authentification serveur obligatoire via Firebase ID Token
  const authHeader = req.headers.get("authorization") ?? "";
  const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!idToken) {
    return NextResponse.json(
      { error: "Otantifikasyon obligatwa pou peye.", code: "AUTH_REQUIRED" },
      { status: 401 }
    );
  }

  if (!hasAdminCredentials()) {
    return NextResponse.json(
      { error: "Konfigirasyon sèvè a enkonplè.", code: "SERVER_CONFIG_MISSING" },
      { status: 503 }
    );
  }

  let uid: string;
  try {
    const decoded = await getAdminAuth().verifyIdToken(idToken, true);
    if (decoded.admin === true) {
      return NextResponse.json(
        {
          error: "Kont admin yo gen aksè gratis nan tout fòmasyon yo.",
          code: "ADMIN_FREE_ACCESS",
        },
        { status: 403 }
      );
    }
    uid = decoded.uid;
  } catch {
    return NextResponse.json(
      { error: "Sesyon ou a ekspire oswa li pa valid.", code: "INVALID_AUTH_TOKEN" },
      { status: 401 }
    );
  }

  // 2. Lecture bornée (<= 16 Ko) et validation stricte des entrées NatCash
  const bodyResult = await readJsonBodyWithLimit(req, 16 * 1024);
  if (!bodyResult.ok) {
    return NextResponse.json(
      { error: "Kò JSON an pa valid.", code: bodyResult.code },
      { status: bodyResult.status }
    );
  }

  const validation = validateNatCashCreateInput(bodyResult.data);
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error, code: validation.code },
      { status: validation.status }
    );
  }

  const { amount: clientAmount, courseId, senderPhone, transactionRef } = validation.data;
  const db = getAdminDb();

  // 3. Limitation de débit par utilisateur (max 10 soumissions / 15 min)
  const withinLimit = await checkFirestoreUidRateLimit({
    db,
    scope: "natcash_create",
    uid,
    maxRequests: 10,
    windowSeconds: 900,
  });
  if (!withinLimit) {
    return NextResponse.json(
      {
        error: "Ou fè twòp tantativ peman. Tann kèk minit epi eseye ankò.",
        code: "RATE_LIMITED",
      },
      { status: 429 }
    );
  }

  // 4. Vérifier existence, publication, non-inscription et prix serveur HTG
  const courseSnap = await db.collection("courses").doc(courseId).get();
  if (!courseSnap.exists || courseSnap.data()?.status !== "published") {
    return NextResponse.json(
      { error: "Fòmasyon sa a pa disponib.", code: "COURSE_NOT_FOUND" },
      { status: 404 }
    );
  }

  const enrollmentSnap = await db
    .collection("enrollments")
    .doc(`${uid}_${courseId}`)
    .get();
  if (enrollmentSnap.exists && enrollmentSnap.data()?.status === "active") {
    return NextResponse.json(
      { error: "Ou deja enskri nan fòmasyon sa a.", code: "ALREADY_ENROLLED" },
      { status: 409 }
    );
  }

  const rawServerPrice = courseSnap.data()?.priceHTG;
  if (
    typeof rawServerPrice !== "number" ||
    !Number.isFinite(rawServerPrice) ||
    rawServerPrice <= 0
  ) {
    return NextResponse.json(
      { error: "Fòmasyon sa a poko gen yon pri an HTG disponib.", code: "COURSE_UNPRICED" },
      { status: 422 }
    );
  }

  const serverAmount = Math.round(rawServerPrice);
  if (serverAmount <= 0 || serverAmount > MAX_MONCASH_AMOUNT_HTG) {
    return NextResponse.json(
      { error: "Pri fòmasyon an depase limit la.", code: "INVALID_COURSE_PRICE" },
      { status: 422 }
    );
  }

  if (clientAmount !== serverAmount) {
    return NextResponse.json(
      { error: "Montan an pa koresponn ak pri fòmasyon an.", code: "AMOUNT_MISMATCH" },
      { status: 400 }
    );
  }

  // 5. Éviter la réutilisation d'une référence NatCash déjà soumise (hors échec/expiré)
  try {
    const dupSnap = await db
      .collection("payments")
      .where("merchantReference", "==", transactionRef)
      .limit(5)
      .get();

    const activeDuplicate = dupSnap.docs.some((doc) => {
      const data = doc.data();
      return (
        data.method === "natcash" &&
        data.status !== "failed" &&
        data.status !== "expired"
      );
    });

    if (activeDuplicate) {
      return NextResponse.json(
        {
          error: "Referans tranzaksyon NatCash sa a deja anrejistre.",
          code: "DUPLICATE_TRANSACTION_REF",
        },
        { status: 409 }
      );
    }
  } catch {
    // Continuer si la vérification préalable échoue transitoirement
  }

  const rawBodyLocale =
    bodyResult.data &&
    typeof bodyResult.data === "object" &&
    !Array.isArray(bodyResult.data)
      ? (bodyResult.data as Record<string, unknown>).locale
      : undefined;
  const locale = resolveCheckoutLocale(rawBodyLocale);
  const courseSlug =
    typeof courseSnap.data()?.slug === "string"
      ? (courseSnap.data()?.slug as string)
      : "";

  const orderId = createNatCashOrderId(courseId);
  const merciBase = locale === "kr" ? "/ht/merci" : "/merci";
  const returnParams = new URLSearchParams({ orderId });
  if (courseSlug) returnParams.set("courseSlug", courseSlug);
  const returnPath = `${merciBase}?${returnParams.toString()}`;

  // 6. Enregistrer le paiement NatCash en statut "pending" pour validation serveur/admin
  try {
    await db.collection("payments").doc(orderId).create({
      uid,
      courseId,
      orderId,
      merchantReference: transactionRef,
      senderPhone,
      amount: serverAmount,
      currency: "HTG",
      method: "natcash",
      status: "pending",
      returnUrl: returnPath,
      paymentUrl: null,
      failureReason: null,
      createdAt: FieldValue.serverTimestamp(),
      paidAt: null,
    });
  } catch {
    return NextResponse.json(
      { error: "Nou pa t kapab anrejistre peman NatCash la.", code: "DB_WRITE_FAILED" },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      orderId,
      method: "natcash",
      status: "pending",
      returnPath,
    },
    { status: 201 }
  );
}
