import test from "node:test";
import assert from "node:assert/strict";
import { validateResultSearchInput } from "../src/lib/results/validation.ts";

test("accepts the requested registration search and normalizes its value", () => {
  const result = validateResultSearchInput({
    searchType: "registration",
    registrationNumber: "  rpl-is-bbsp-l3-001896 ",
    examYear: 2026
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.registrationNumber, "RPL-IS-BBSP-L3-001896");
    assert.equal(result.value.examYear, 2026);
  }
});

test("rejects unsupported search types until their data sources are implemented", () => {
  const result = validateResultSearchInput({
    searchType: "roll",
    registrationNumber: "RPL-IS-BBSP-L3-001896",
    examYear: 2026
  });
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.code, "UNSUPPORTED_SEARCH_TYPE");
});

test("rejects malformed registration numbers", () => {
  const result = validateResultSearchInput({
    searchType: "registration",
    registrationNumber: "###",
    examYear: 2026
  });
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.code, "INVALID_REGISTRATION");
});

test("rejects invalid examination years", () => {
  const result = validateResultSearchInput({
    searchType: "registration",
    registrationNumber: "RPL-IS-BBSP-L3-001896",
    examYear: 1800
  });
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.code, "INVALID_EXAM_YEAR");
});
