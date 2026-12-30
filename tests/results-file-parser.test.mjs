import test from "node:test";
import assert from "node:assert/strict";
import ExcelJS from "exceljs";
import { ImportFileError, parseResultsImportFile } from "../src/lib/results/file-parser.ts";

const headers = ["registration_number", "full_name", "exam_name", "exam_year", "course_name", "outcome"];

test("CSV import strips UTF-8 BOM, preserves quoted commas and original row numbers", async () => {
  const csv = [
    headers.join(","),
    'STTC-0001,"Rahim, Karim",Final,2026,Electrical,PASS',
    ",,,,,",
    "STTC-0002,Karim Ahmed,Final,2026,Electrical,FAIL",
  ].join("\r\n");
  const rows = await parseResultsImportFile("results.csv", Buffer.from("\uFEFF" + csv, "utf8"));
  assert.equal(rows.length, 2);
  assert.equal(rows[0].fullName, "Rahim, Karim");
  assert.equal(rows[0].__sourceRowNumber, 2);
  assert.equal(rows[1].__sourceRowNumber, 4);
});

test("XLSX import reads the first visible worksheet and numeric cells", async () => {
  const workbook = new ExcelJS.Workbook();
  workbook.addWorksheet("Results").addRows([
    headers,
    ["STTC-0003", "Nusrat Jahan", "Final", 2026, "Computer", "PASS"],
  ]);
  const bytes = Buffer.from(await workbook.xlsx.writeBuffer());
  const rows = await parseResultsImportFile("results.xlsx", bytes);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].examYear, "2026");
  assert.equal(rows[0].registrationNumber, "STTC-0003");
});

test("rejects duplicate aliases for the same required field", async () => {
  const csv = [
    [...headers, "registration_no"].join(","),
    ["STTC-0001", "Test Learner", "Final", "2026", "Electrical", "PASS", "STTC-0002"].join(","),
  ].join("\n");
  await assert.rejects(
    parseResultsImportFile("duplicate.csv", Buffer.from(csv)),
    error => error instanceof ImportFileError && /একাধিক column/.test(error.message),
  );
});

test("rejects malformed files with a user-facing validation error", async () => {
  await assert.rejects(
    parseResultsImportFile("broken.xlsx", Buffer.from("not-an-xlsx-file")),
    error => error instanceof ImportFileError && /ফাইলটি পড়া যাচ্ছে না/.test(error.message),
  );
});

test("rejects unsupported extensions and files larger than 4 MB", async () => {
  await assert.rejects(parseResultsImportFile("results.txt", Buffer.from("data")), ImportFileError);
  await assert.rejects(parseResultsImportFile("results.csv", Buffer.alloc(4 * 1024 * 1024 + 1)), ImportFileError);
});

test("enforces the 5,000 non-empty row limit", async () => {
  const row = ["STTC-0001", "Test Learner", "Final", "2026", "Electrical", "PASS"].join(",");
  const csv = [headers.join(","), ...Array.from({ length: 5001 }, () => row)].join("\n");
  await assert.rejects(
    parseResultsImportFile("too-many.csv", Buffer.from(csv)),
    error => error instanceof ImportFileError && /৫,০০০/.test(error.message),
  );
});
