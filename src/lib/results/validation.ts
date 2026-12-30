export type ResultSearchInput = {
  searchType: "registration";
  registrationNumber: string;
  examYear: number;
};

export type ValidationResult =
  | { ok: true; value: ResultSearchInput }
  | { ok: false; code: string; message: string };

export function validateResultSearchInput(input: unknown): ValidationResult {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, code: "INVALID_REQUEST", message: "অনুসন্ধানের তথ্য সঠিক নয়।" };
  }

  const value = input as Record<string, unknown>;
  if (value.searchType !== "registration") {
    return {
      ok: false,
      code: "UNSUPPORTED_SEARCH_TYPE",
      message: "এই মুহূর্তে শুধু Registration Number দিয়ে অনুসন্ধান করা যাবে।"
    };
  }

  if (typeof value.registrationNumber !== "string") {
    return { ok: false, code: "INVALID_REGISTRATION", message: "সঠিক Registration Number লিখুন।" };
  }

  const registrationNumber = value.registrationNumber.trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9-]{3,63}$/.test(registrationNumber)) {
    return { ok: false, code: "INVALID_REGISTRATION", message: "Registration Number-এর ফরম্যাট সঠিক নয়।" };
  }

  if (
    typeof value.examYear !== "number" ||
    !Number.isInteger(value.examYear) ||
    value.examYear < 2000 ||
    value.examYear > 2100
  ) {
    return { ok: false, code: "INVALID_EXAM_YEAR", message: "সঠিক পরীক্ষার বছর নির্বাচন করুন।" };
  }

  return {
    ok: true,
    value: { searchType: "registration", registrationNumber, examYear: value.examYear }
  };
}
