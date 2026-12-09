import test from "node:test";
import assert from "node:assert/strict";
import {
  isContactSubjectId,
  MAX_CONTACT_MESSAGE_LENGTH,
  validateContactSubmission,
} from "./validation";

test("isContactSubjectId accepts only supported categories", () => {
  assert.equal(isContactSubjectId("formation"), true);
  assert.equal(isContactSubjectId("paiement"), true);
  assert.equal(isContactSubjectId("inscription"), true);
  assert.equal(isContactSubjectId("autre"), true);
  assert.equal(isContactSubjectId("spam"), false);
  assert.equal(isContactSubjectId(null), false);
});

test("validateContactSubmission accepts valid payload and normalizes fields", () => {
  const res = validateContactSubmission({
    name: "  Jean Baptiste  ",
    email: "  Jean@Example.COM ",
    subjectType: "paiement",
    subject: "MonCash confirmation",
    message: "Bonjour, je voudrais savoir comment finaliser mon paiement MonCash.",
    lang: "kr",
  });

  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.data.name, "Jean Baptiste");
    assert.equal(res.data.email, "jean@example.com");
    assert.equal(res.data.subjectType, "paiement");
    assert.equal(res.data.subject, "MonCash confirmation");
    assert.equal(res.data.lang, "kr");
  }
});

test("validateContactSubmission rejects missing name, invalid email, and short/long messages", () => {
  const shortName = validateContactSubmission({
    name: "A",
    email: "a@b.co",
    subjectType: "formation",
    subject: "",
    message: "Message valide ici.",
  });
  assert.deepEqual(shortName, { ok: false, field: "name", code: "NAME_REQUIRED" });

  const badEmail = validateContactSubmission({
    name: "Marie Claire",
    email: "invalid-email",
    subjectType: "formation",
    subject: "",
    message: "Message valide ici.",
  });
  assert.deepEqual(badEmail, { ok: false, field: "email", code: "EMAIL_INVALID" });

  const shortMsg = validateContactSubmission({
    name: "Marie Claire",
    email: "marie@example.com",
    subjectType: "autre",
    subject: "",
    message: "Court",
  });
  assert.deepEqual(shortMsg, {
    ok: false,
    field: "message",
    code: "MESSAGE_TOO_SHORT",
  });

  const longMsg = validateContactSubmission({
    name: "Marie Claire",
    email: "marie@example.com",
    subjectType: "autre",
    subject: "",
    message: "x".repeat(MAX_CONTACT_MESSAGE_LENGTH + 1),
  });
  assert.deepEqual(longMsg, {
    ok: false,
    field: "message",
    code: "MESSAGE_TOO_LONG",
  });
});
