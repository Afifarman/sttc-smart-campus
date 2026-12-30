import test from "node:test";
import assert from "node:assert/strict";
import { isAdmissionHoneypotFilled, parseAdmissionPayload } from "../src/lib/admission-validation.ts";

const valid = {
  fullName: "Rahim Uddin",
  phone: "01712345678",
  email: "rahim@example.com",
  courseName: "IT Support",
  preferredBatch: "Morning",
  educationLevel: "HSC",
  consent: true
};

test("accepts valid admission application and normalizes whitespace", () => {
  assert.deepEqual(parseAdmissionPayload({ ...valid, fullName: "  Rahim   Uddin " }), {
    fullName: "Rahim Uddin",
    phone: valid.phone,
    email: valid.email,
    courseName: valid.courseName,
    preferredBatch: valid.preferredBatch,
    educationLevel: valid.educationLevel
  });
});

test("rejects missing name, invalid phone, email and course", () => {
  for (const payload of [
    { ...valid, fullName: " " },
    { ...valid, phone: "not-a-phone" },
    { ...valid, email: "invalid-email" },
    { ...valid, courseName: "" }
  ]) assert.throws(() => parseAdmissionPayload(payload));
});

test("requires explicit consent and limits field lengths", () => {
  assert.throws(() => parseAdmissionPayload({ ...valid, consent: false }), /সম্মতি/);
  assert.throws(() => parseAdmissionPayload({ ...valid, fullName: "x".repeat(101) }));
  assert.throws(() => parseAdmissionPayload({ ...valid, courseName: "x".repeat(121) }));
});

test("detects honeypot submissions without treating ordinary payloads as spam", () => {
  assert.equal(isAdmissionHoneypotFilled({ ...valid, website: "https://spam.test" }), true);
  assert.equal(isAdmissionHoneypotFilled(valid), false);
});
