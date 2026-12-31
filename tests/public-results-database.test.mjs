import test from "node:test";
import assert from "node:assert/strict";
import { getPublicResultsDatabaseConfig } from "../src/lib/results/public-database.ts";

test("reports missing Preview database configuration without exposing credentials", () => {
  assert.deepEqual(getPublicResultsDatabaseConfig("  "), { status: "missing" });
  assert.deepEqual(getPublicResultsDatabaseConfig(undefined), { status: "missing" });
});

test("rejects malformed and non-Postgres database URLs", () => {
  assert.deepEqual(getPublicResultsDatabaseConfig("not-a-url"), { status: "invalid" });
  assert.deepEqual(getPublicResultsDatabaseConfig("https://example.com/db"), { status: "invalid" });
  assert.deepEqual(getPublicResultsDatabaseConfig("postgresql://user@db.example.com/db"), { status: "invalid" });
});

test("accepts a valid Postgres URL without modifying its credentials", () => {
  const url = "postgresql://readonly:secret@db.example.com/results?sslmode=require";
  assert.deepEqual(getPublicResultsDatabaseConfig(url), { status: "ready", connectionString: url });
});
