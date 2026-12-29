import test from "node:test";
import assert from "node:assert/strict";
import {
  isAllowedErpRecordStatus,
  isValidErpRecordId,
  isValidErpTitle,
  validateErpPayload
} from "../src/app/erp/validation.ts";

const fields = [
  { key: "name", label: "Name", required: true },
  { key: "count", label: "Count", type: "number" },
  { key: "date", label: "Date", type: "date" },
  { key: "state", label: "State", options: ["Open", "Closed"] }
];

test("accepts valid payload and converts numbers", () => {
  const form = new FormData();
  form.set("name", "Test trainee");
  form.set("count", "12.5");
  form.set("date", "2026-12-29");
  form.set("state", "Open");
  assert.deepEqual(validateErpPayload(form, fields), {
    name: "Test trainee", count: 12.5, date: "2026-12-29", state: "Open"
  });
});

test("rejects missing required fields", () => {
  assert.throws(() => validateErpPayload(new FormData(), fields), /আবশ্যক/);
});

test("rejects negative and non-finite numbers", () => {
  for (const value of ["-1", "Infinity", "NaN"]) {
    const form = new FormData();
    form.set("name", "Test");
    form.set("count", value);
    assert.throws(() => validateErpPayload(form, fields));
  }
});

test("rejects invalid select values and impossible dates", () => {
  const invalidChoice = new FormData();
  invalidChoice.set("name", "Test");
  invalidChoice.set("state", "Injected");
  assert.throws(() => validateErpPayload(invalidChoice, fields));
  const invalidDate = new FormData();
  invalidDate.set("name", "Test");
  invalidDate.set("date", "2026-02-31");
  assert.throws(() => validateErpPayload(invalidDate, fields));
});

test("validates record title, UUID and status", () => {
  assert.equal(isValidErpTitle("STTC record"), true);
  assert.equal(isValidErpTitle(" ".repeat(2)), false);
  assert.equal(isValidErpTitle("x".repeat(161)), false);
  assert.equal(isValidErpRecordId("a8e2a6b4-4c4d-4c91-8a6b-0c7d0a9a4b01"), true);
  assert.equal(isValidErpRecordId("not-a-uuid"), false);
  assert.equal(isAllowedErpRecordStatus("active"), true);
  assert.equal(isAllowedErpRecordStatus("root"), false);
});
