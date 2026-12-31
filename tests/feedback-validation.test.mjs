import test from "node:test";
import assert from "node:assert/strict";
import { isFeedbackHoneypotFilled, parseFeedbackPayload } from "../src/lib/feedback-validation.ts";

const valid = {
  category: "complaint",
  fullName: "Rahim Uddin",
  contact: "01712345678",
  message: "The classroom projector is not working properly.",
  consent: true
};

test("accepts valid feedback and trims optional fields", () => {
  assert.deepEqual(parseFeedbackPayload({ ...valid, fullName: "  Rahim   Uddin " }), {
    category: "complaint",
    fullName: "Rahim Uddin",
    contact: valid.contact,
    message: valid.message
  });
});

test("accepts anonymous feedback without contact details", () => {
  assert.deepEqual(parseFeedbackPayload({
    category: "suggestion",
    message: "Please add more practical lab sessions.",
    consent: true
  }), {
    category: "suggestion",
    fullName: null,
    contact: null,
    message: "Please add more practical lab sessions."
  });
});

test("rejects invalid category, contact, message length and missing consent", () => {
  for (const payload of [
    { ...valid, category: "unknown" },
    { ...valid, contact: "not a valid contact" },
    { ...valid, message: "short" },
    { ...valid, message: "x".repeat(3001) },
    { ...valid, consent: false }
  ]) assert.throws(() => parseFeedbackPayload(payload));
});

test("rejects non-object payloads and oversized names", () => {
  assert.throws(() => parseFeedbackPayload(null));
  assert.throws(() => parseFeedbackPayload({ ...valid, fullName: "x".repeat(101) }));
});

test("detects honeypot submissions", () => {
  assert.equal(isFeedbackHoneypotFilled({ ...valid, website: "spam.example" }), true);
  assert.equal(isFeedbackHoneypotFilled(valid), false);
});
