import ExcelJS from "exceljs";
import { Readable } from "node:stream";
function normalizeImportHeader(value: unknown): string {
  return String(value ?? "").replace(/^\uFEFF/, "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

const MAX_BYTES = 4 * 1024 * 1024;
const MAX_ROWS = 5000;
const HEADER_ALIASES: Record<string, string[]> = {
  registrationNumber: ["registrationnumber", "registrationno", "registration", "regno", "regnumber"],
  fullName: ["fullname", "studentname", "traineename", "name"],
  examName: ["examname", "examination", "assessmentname"],
  examYear: ["examyear", "year", "examinationyear"],
  courseName: ["coursename", "course", "trade"],
  batchName: ["batchname", "batch"],
  grade: ["grade", "resultgrade"],
  gpa: ["gpa", "cgpa"],
  outcome: ["outcome", "passfail", "result", "status"],
  certificateNumber: ["certificatenumber", "certificateno", "certificate"],
};
const REQUIRED_FIELDS = ["registrationNumber", "fullName", "examName", "examYear", "courseName", "outcome"];
const HEADER_TO_FIELD = new Map(
  Object.entries(HEADER_ALIASES).flatMap(([field, aliases]) => aliases.map(alias => [alias, field] as const)),
);

export class ImportFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImportFileError";
  }
}

function cellText(cell: ExcelJS.Cell): string {
  const value = cell.value;
  if (value == null) return "";
  if (typeof value === "object") {
    if ("result" in value) return value.result == null ? "" : String(value.result);
    if ("richText" in value) return value.richText.map(part => part.text).join("");
    if ("text" in value) return String(value.text ?? "");
    if ("hyperlink" in value) {
      const hyperlinkValue = value as { text?: string; hyperlink?: string };
      return String(hyperlinkValue.text ?? hyperlinkValue.hyperlink ?? "");
    }
  }
  return cell.text || String(value);
}

function worksheetToRecords(sheet: ExcelJS.Worksheet): Array<Record<string, unknown>> {
  if (sheet.rowCount < 2) throw new ImportFileError("ফাইলে header এবং অন্তত একটি ফলাফলের row থাকতে হবে।");

  const columns = new Map<string, number>();
  const headerRow = sheet.getRow(1);
  headerRow.eachCell({ includeEmpty: false }, (cell, columnNumber) => {
    const header = normalizeImportHeader(cellText(cell));
    if (!header) return;
    const field = HEADER_TO_FIELD.get(header);
    if (!field) return;
    if (columns.has(field)) {
      throw new ImportFileError(`একই ${field} field-এর একাধিক column আছে। একটি column রেখে আবার Import করুন।`);
    }
    columns.set(field, columnNumber);
  });

  const missing = REQUIRED_FIELDS.filter(field => !columns.has(field));
  if (missing.length) {
    throw new ImportFileError("Template অনুযায়ী Registration Number, Full Name, Exam Name, Exam Year, Course Name ও Outcome column দিন।");
  }

  const records: Array<Record<string, unknown>> = [];
  for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber += 1) {
    const row = sheet.getRow(rowNumber);
    const record: Record<string, unknown> = { __sourceRowNumber: rowNumber };
    let hasValue = false;
    for (const [field, column] of columns) {
      const value = cellText(row.getCell(column)).trim();
      record[field] = value;
      if (value) hasValue = true;
    }
    if (hasValue) records.push(record);
    if (records.length > MAX_ROWS) {
      throw new ImportFileError("একবারে সর্বোচ্চ ৫,০০০টি row Import করা যাবে।");
    }
  }
  if (!records.length) throw new ImportFileError("ফাইলে কোনো ফলাফলের row নেই।");
  return records;
}

export async function parseResultsImportFile(filename: string, bytes: Buffer): Promise<Array<Record<string, unknown>>> {
  const extension = filename.toLowerCase().split(".").pop();
  if (!["csv", "xlsx"].includes(extension ?? "")) {
    throw new ImportFileError("শুধু .xlsx অথবা .csv ফাইল গ্রহণ করা হবে।");
  }
  if (!bytes.length || bytes.length > MAX_BYTES) {
    throw new ImportFileError("ফাইল খালি অথবা ৪ MB সীমার বেশি।");
  }

  try {
    const workbook = new ExcelJS.Workbook();
    if (extension === "xlsx") {
      await workbook.xlsx.load(bytes as unknown as Parameters<typeof workbook.xlsx.load>[0]);
    } else {
      const csv = bytes.toString("utf8").replace(/^\uFEFF/, "");
      await workbook.csv.read(Readable.from([csv]));
    }
    const sheet = workbook.worksheets.find(item => item.state === "visible");
    if (!sheet) throw new ImportFileError("ফাইলে দৃশ্যমান worksheet পাওয়া যায়নি।");
    return worksheetToRecords(sheet);
  } catch (error) {
    if (error instanceof ImportFileError) throw error;
    throw new ImportFileError("ফাইলটি পড়া যাচ্ছে না। Excel/CSV ফাইলটি সঠিকভাবে Save করে আবার চেষ্টা করুন।");
  }
}
