export type FeedbackCategory = "suggestion" | "complaint" | "service" | "other";

export type FeedbackPayload = {
  category: FeedbackCategory;
  fullName: string | null;
  contact: string | null;
  message: string;
};

function optionalText(value: unknown, field: string, maxLength: number): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") throw new Error(field + " সঠিক নয়।");
  const normalized = value.trim().replace(/\\s+/g, " ");
  if (normalized.length > maxLength) throw new Error(field + " সর্বোচ্চ " + maxLength + " অক্ষর হতে পারে।");
  return normalized || null;
}

export function isFeedbackHoneypotFilled(input: unknown): boolean {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  const website = (input as Record<string, unknown>).website;
  return typeof website === "string" && website.trim().length > 0;
}

export function parseFeedbackPayload(input: unknown): FeedbackPayload {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("ফর্মের তথ্য সঠিক নয়।");
  }
  const data = input as Record<string, unknown>;
  const categories: FeedbackCategory[] = ["suggestion", "complaint", "service", "other"];
  if (typeof data.category !== "string" || !categories.includes(data.category as FeedbackCategory)) {
    throw new Error("মতামতের ধরন নির্বাচন করুন।");
  }
  const fullName = optionalText(data.fullName, "নাম", 100);
  const contact = optionalText(data.contact, "যোগাযোগ", 254);
  if (contact && contact.length > 0 && !/^(?:[^\\s@]+@[^\\s@]+\\.[^\\s@]+|\\+?[0-9][0-9\\s()-]{7,18})$/.test(contact)) {
    throw new Error("সঠিক ইমেইল অথবা মোবাইল নম্বর লিখুন।");
  }
  if (data.message === undefined || typeof data.message !== "string") {
    throw new Error("বিস্তারিত লিখুন।");
  }
  const message = data.message.trim().replace(/\\r\\n/g, "\\n");
  if (message.length < 10) throw new Error("বিস্তারিত কমপক্ষে ১০ অক্ষরের হতে হবে।");
  if (message.length > 3000) throw new Error("বিস্তারিত সর্বোচ্চ ৩০০০ অক্ষর হতে পারে।");
  if (data.consent !== true) throw new Error("তথ্য জমা দিতে সম্মতি প্রয়োজন।");
  return { category: data.category as FeedbackCategory, fullName, contact, message };
}
