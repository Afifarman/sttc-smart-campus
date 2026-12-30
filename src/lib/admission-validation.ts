export type AdmissionPayload = {
  fullName: string;
  phone: string;
  email: string | null;
  courseName: string;
  preferredBatch: string | null;
  educationLevel: string | null;
};

function readText(value: unknown, field: string, maxLength: number, required = false): string | null {
  if (value === undefined || value === null || value === "") {
    if (required) throw new Error(field + " আবশ্যক।");
    return null;
  }
  if (typeof value !== "string") throw new Error(field + " সঠিক নয়।");
  const normalized = value.trim().replace(/\s+/g, " ");
  if (required && normalized.length === 0) throw new Error(field + " আবশ্যক।");
  if (normalized.length > maxLength) throw new Error(field + " সর্বোচ্চ " + maxLength + " অক্ষর হতে পারে।");
  return normalized || null;
}

export function isAdmissionHoneypotFilled(input: unknown): boolean {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  const website = (input as Record<string, unknown>).website;
  return typeof website === "string" && website.trim().length > 0;
}

export function parseAdmissionPayload(input: unknown): AdmissionPayload {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("আবেদনের তথ্য সঠিক নয়।");
  }
  const data = input as Record<string, unknown>;
  const fullName = readText(data.fullName, "পূর্ণ নাম", 100, true)!;
  if (fullName.length < 2) throw new Error("পূর্ণ নাম কমপক্ষে ২ অক্ষরের হতে হবে।");

  const phone = readText(data.phone, "মোবাইল নম্বর", 20, true)!;
  if (!/^\+?[0-9][0-9\s()-]{7,18}$/.test(phone)) {
    throw new Error("সঠিক মোবাইল নম্বর লিখুন।");
  }

  const email = readText(data.email, "ইমেইল", 254);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("সঠিক ইমেইল ঠিকানা লিখুন।");
  }

  const courseName = readText(data.courseName, "কোর্স/ট্রেড", 120, true)!;
  if (courseName.length < 2) throw new Error("কোর্স/ট্রেডের নাম লিখুন।");

  const preferredBatch = readText(data.preferredBatch, "পছন্দের ব্যাচ", 100);
  const educationLevel = readText(data.educationLevel, "শিক্ষাগত যোগ্যতা", 120);

  if (data.consent !== true) throw new Error("আবেদন জমা দিতে সম্মতি প্রয়োজন।");

  return { fullName, phone, email, courseName, preferredBatch, educationLevel };
}
