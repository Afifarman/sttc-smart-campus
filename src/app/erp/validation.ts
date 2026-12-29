export type ErpValidationField = {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "textarea" | "select";
  required?: boolean;
  options?: readonly string[];
};

const allowedStatuses = new Set(["active", "draft", "pending", "approved", "rejected", "closed"]);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidErpRecordId(value: string): boolean {
  return uuidPattern.test(value);
}

export function isValidErpTitle(value: string): boolean {
  return value.trim().length > 0 && value.trim().length <= 160;
}

export function isAllowedErpRecordStatus(value: string): boolean {
  return allowedStatuses.has(value);
}

export function validateErpPayload(formData: FormData, fields: readonly ErpValidationField[]) {
  const payload: Record<string, string | number | null> = {};
  for (const field of fields) {
    const raw = String(formData.get(field.key) ?? "").trim();
    if (field.required && !raw) throw new Error(`${field.label} আবশ্যক।`);
    if (raw.length > (field.type === "textarea" ? 5000 : 500)) {
      throw new Error(`${field.label} নির্ধারিত দৈর্ঘ্যের চেয়ে বড়।`);
    }
    if (raw && field.options && !field.options.includes(raw)) {
      throw new Error(`${field.label} তালিকার বৈধ অপশন থেকে নির্বাচন করুন।`);
    }
    if (field.type === "number" && raw !== "") {
      const value = Number(raw);
      if (!Number.isFinite(value) || value < 0) throw new Error(`${field.label} শূন্য বা তার বেশি সঠিক সংখ্যা হতে হবে।`);
      payload[field.key] = value;
    } else if (field.type === "date" && raw !== "") {
      const parsed = new Date(`${raw}T00:00:00.000Z`);
      if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(raw) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== raw) {
        throw new Error(`${field.label} সঠিক তারিখ হতে হবে।`);
      }
      payload[field.key] = raw;
    } else {
      payload[field.key] = raw === "" ? null : raw;
    }
  }
  return payload;
}
