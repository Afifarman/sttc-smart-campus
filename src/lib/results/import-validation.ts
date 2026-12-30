export type ImportRow = {
  rowNumber: number;
  registrationNumber: string;
  fullName: string;
  examName: string;
  examYear: number;
  courseName: string;
  batchName: string | null;
  grade: string | null;
  gpa: number | null;
  outcome: "PASS" | "FAIL";
  certificateNumber: string | null;
  validationErrors: string[];
  status: "pending_review" | "invalid";
};

const aliases: Record<string, string[]> = {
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

export function normalizeImportHeader(value: unknown): string {
  return String(value ?? "").replace(/^\uFEFF/, "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function validateImportRows(inputRows: Array<Record<string, unknown>>): ImportRow[] {
  const seen = new Set<string>();
  const namesByRegistration = new Map<string, string>();
  const seenCertificates = new Set<string>();

  return inputRows.map((source, index) => {
    const row: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(source)) {
      const normalized = normalizeImportHeader(key);
      for (const [field, names] of Object.entries(aliases)) {
        if (names.includes(normalized)) row[field] = value;
      }
    }

    const registrationNumber = String(row.registrationNumber ?? "").trim().toUpperCase();
    const fullName = String(row.fullName ?? "").trim();
    const examName = String(row.examName ?? "").trim();
    const examYearText = String(row.examYear ?? "").trim();
    const examYear = examYearText ? Number(examYearText) : Number.NaN;
    const courseName = String(row.courseName ?? "").trim();
    const outcomeRaw = String(row.outcome ?? "").trim().toUpperCase();
    const outcome = ["PASS", "PASSED", "উত্তীর্ণ", "পাস", "COMPETENT"].includes(outcomeRaw)
      ? "PASS"
      : ["FAIL", "FAILED", "অনুত্তীর্ণ", "ফেল", "NOT YET COMPETENT"].includes(outcomeRaw)
        ? "FAIL"
        : null;
    const gpaText = String(row.gpa ?? "").trim();
    const gpa = gpaText === "" ? null : Number(gpaText);
    const validationErrors: string[] = [];

    if (!/^[A-Z0-9][A-Z0-9-]{3,63}$/.test(registrationNumber)) validationErrors.push("Registration Number সঠিক নয়।");
    if (!fullName || fullName.length > 160) validationErrors.push("Student Name আবশ্যক (সর্বোচ্চ ১৬০ অক্ষর)।");
    if (!examName || examName.length > 160) validationErrors.push("Exam Name আবশ্যক (সর্বোচ্চ ১৬০ অক্ষর)।");
    if (!Number.isInteger(examYear) || examYear < 2000 || examYear > 2100) validationErrors.push("Exam Year ২০০০–২১০০-এর মধ্যে হতে হবে।");
    if (!courseName || courseName.length > 160) validationErrors.push("Course Name আবশ্যক (সর্বোচ্চ ১৬০ অক্ষর)।");
    if (!outcome) validationErrors.push("Outcome অবশ্যই PASS অথবা FAIL হতে হবে।");
    if (gpa !== null && (!Number.isFinite(gpa) || gpa < 0 || gpa > 5)) validationErrors.push("GPA ০ থেকে ৫-এর মধ্যে হতে হবে।");

    const hasDuplicateKey = Boolean(registrationNumber && examName && Number.isInteger(examYear));
    const key = [registrationNumber, examName.toLowerCase(), examYear].join("|");
    if (hasDuplicateKey && seen.has(key)) validationErrors.push("একই ফাইলে এই শিক্ষার্থী ও পরীক্ষার duplicate row আছে।");
    if (hasDuplicateKey) seen.add(key);

    if (registrationNumber && fullName) {
      const priorName = namesByRegistration.get(registrationNumber);
      if (priorName && priorName !== fullName.toLowerCase()) {
        validationErrors.push("একই Registration Number-এর জন্য ফাইলে একাধিক Student Name আছে।");
      } else {
        namesByRegistration.set(registrationNumber, fullName.toLowerCase());
      }
    }

    const certificateNumber = String(row.certificateNumber ?? "").trim() || null;
    if (certificateNumber && seenCertificates.has(certificateNumber.toLowerCase())) {
      validationErrors.push("একই Certificate Number ফাইলে একাধিকবার আছে।");
    }
    if (certificateNumber) seenCertificates.add(certificateNumber.toLowerCase());

    const sourceRowNumber = Number(source.__sourceRowNumber);
    return {
      rowNumber: Number.isInteger(sourceRowNumber) && sourceRowNumber >= 2 ? sourceRowNumber : index + 2,
      registrationNumber,
      fullName,
      examName,
      examYear: Number.isInteger(examYear) ? examYear : 2000,
      courseName,
      batchName: String(row.batchName ?? "").trim() || null,
      grade: String(row.grade ?? "").trim() || null,
      gpa,
      outcome: outcome ?? "FAIL",
      certificateNumber,
      validationErrors,
      status: validationErrors.length ? "invalid" : "pending_review",
    };
  });
}
