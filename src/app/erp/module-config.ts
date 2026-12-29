export type ErpModuleKey = "admin" | "students" | "courses" | "nsda" | "attendance" | "inventory" | "finance" | "stipend" | "documents" | "reports";
export type FieldConfig = { key: string; label: string; type?: "text" | "number" | "date" | "textarea" | "select"; required?: boolean; options?: string[] };

export const erpModules: Record<ErpModuleKey, { title: string; english: string; description: string; fields: FieldConfig[] }> = {
  admin: { title: "অ্যাডমিন ও রোল ব্যবস্থাপনা", english: "Admin & Role Management", description: "প্রশাসনিক কাজ, অনুমোদন ও staff-operation রেকর্ড। User role assignment কেবল অনুমোদিত administrator-এর নিরাপদ provisioning প্রক্রিয়ায় হবে।", fields: [
    { key: "record_type", label: "রেকর্ডের ধরন", required: true, options: ["Department", "Staff operation", "Approval request", "Administrative note"] },
    { key: "reference", label: "রেফারেন্স / কর্মী ID" }, { key: "description", label: "বিবরণ", type: "textarea", required: true }, { key: "status", label: "অবস্থা", options: ["Draft", "Pending", "Approved", "Rejected", "Closed"] }
  ] },
  students: { title: "শিক্ষার্থী ও প্রশিক্ষণার্থী", english: "Student & Trainee Management", description: "শিক্ষার্থী নিবন্ধন, প্রোফাইল, ব্যাচ এনরোলমেন্ট ও স্ট্যাটাস রেকর্ড।", fields: [
    { key: "trainee_id", label: "Trainee ID", required: true }, { key: "full_name", label: "পূর্ণ নাম", required: true }, { key: "auth_user_id", label: "Linked Supabase Auth User UUID (optional)" }, { key: "phone", label: "মোবাইল" }, { key: "course", label: "কোর্স" }, { key: "batch", label: "ব্যাচ" }, { key: "status", label: "স্ট্যাটাস", options: ["Applicant", "Active", "On hold", "Dropped", "Graduate"] }
  ] },
  courses: { title: "কোর্স, ব্যাচ ও প্রশিক্ষক", english: "Course, Batch & Trainer", description: "কোর্স, ট্রেড, ব্যাচ, সময়সূচি ও প্রশিক্ষক-সংক্রান্ত রেকর্ড।", fields: [
    { key: "course_code", label: "কোর্স কোড", required: true }, { key: "course_name", label: "কোর্সের নাম", required: true }, { key: "trade", label: "ট্রেড" }, { key: "duration_hours", label: "মোট ঘণ্টা", type: "number" }, { key: "trainer", label: "প্রশিক্ষক" }, { key: "status", label: "অবস্থা", options: ["Planned", "Enrolling", "Running", "Completed", "Archived"] }
  ] },
  nsda: { title: "NSDA অ্যাসেসমেন্ট", english: "NSDA Assessment", description: "CBT/CBA assessment schedule, assessor, marks ও ফলাফলের রেকর্ড। এটি NSDA-তে স্বয়ংক্রিয় submission নয়।", fields: [
    { key: "trainee_id", label: "Trainee ID", required: true }, { key: "assessment_name", label: "Assessment", required: true }, { key: "assessor", label: "Assessor" }, { key: "assessment_date", label: "তারিখ", type: "date" }, { key: "marks", label: "প্রাপ্ত নম্বর", type: "number" }, { key: "result", label: "ফলাফল", options: ["Pending", "Competent", "Not Yet Competent", "Reassessment"] }
  ] },
  attendance: { title: "উপস্থিতি ও প্রশিক্ষণ ঘণ্টা", english: "Attendance & Training Hours", description: "দৈনিক trainee/trainer উপস্থিতি ও প্রশিক্ষণ ঘণ্টার রেকর্ড। সংশোধন audit trail-এ সংরক্ষিত হয়।", fields: [
    { key: "trainee_id", label: "Trainee / Trainer ID", required: true }, { key: "session_date", label: "তারিখ", type: "date", required: true }, { key: "attendance_status", label: "উপস্থিতি", options: ["Present", "Absent", "Late", "Leave"] }, { key: "hours", label: "প্রশিক্ষণ ঘণ্টা", type: "number" }, { key: "notes", label: "মন্তব্য", type: "textarea" }
  ] },
  inventory: { title: "ল্যাব ও ইনভেন্টরি", english: "Lab & Inventory", description: "সম্পদ, ল্যাব সরঞ্জাম, stock, issue/return ও maintenance রেকর্ড।", fields: [
    { key: "asset_code", label: "Asset ID", required: true }, { key: "asset_name", label: "সম্পদের নাম", required: true }, { key: "category", label: "ক্যাটাগরি" }, { key: "quantity", label: "পরিমাণ", type: "number" }, { key: "condition", label: "অবস্থা", options: ["New", "Good", "Needs repair", "Damaged", "Disposed"] }, { key: "location", label: "অবস্থান / ল্যাব" }
  ] },
  finance: { title: "হিসাব ও আর্থিক ব্যবস্থাপনা", english: "Accounts & Finance", description: "ফি, আয়-ব্যয় ও voucher রেজিস্টার। এটি payment gateway, bank reconciliation বা accounting ledger নয়।", fields: [
    { key: "voucher_no", label: "Voucher No.", required: true }, { key: "transaction_type", label: "ধরন", options: ["Income", "Expense", "Fee", "Refund"] }, { key: "amount", label: "পরিমাণ (BDT)", type: "number", required: true }, { key: "payment_method", label: "পেমেন্ট মাধ্যম", options: ["Cash", "bKash", "Nagad", "Bank", "Other"] }, { key: "transaction_date", label: "তারিখ", type: "date" }, { key: "notes", label: "বিবরণ", type: "textarea" }
  ] },
  stipend: { title: "উপবৃত্তি ব্যবস্থাপনা", english: "Stipend Management", description: "যোগ্যতা, beneficiary ও payment-status রেজিস্টার। কোনো অর্থ বিতরণ বা payout হবে না।", fields: [
    { key: "trainee_id", label: "Trainee ID", required: true }, { key: "period", label: "মাস / সময়কাল", required: true }, { key: "amount", label: "উপবৃত্তি (BDT)", type: "number" }, { key: "eligibility", label: "যোগ্যতা", options: ["Pending review", "Eligible", "Not eligible"] }, { key: "payment_status", label: "পেমেন্ট অবস্থা", options: ["Not scheduled", "Scheduled", "Paid (record only)", "On hold"] }
  ] },
  documents: { title: "প্রশাসনিক নথি", english: "Administrative Documents", description: "অফিসিয়াল নথির metadata, numbering ও issuance register। PDF generation/signature আলাদা workflow।", fields: [
    { key: "document_no", label: "নথি নম্বর", required: true }, { key: "document_type", label: "নথির ধরন", options: ["Notice", "Office order", "Certificate", "Appointment letter", "TA/DA bill", "Other"] }, { key: "subject", label: "বিষয়", required: true }, { key: "issue_date", label: "তারিখ", type: "date" }, { key: "status", label: "অবস্থা", options: ["Draft", "Reviewed", "Issued", "Voided"] }
  ] },
  reports: { title: "রিপোর্ট ও অ্যানালিটিক্স", english: "Reports & Analytics", description: "রিপোর্টের অনুরোধ, scope ও review metadata। গণনাকৃত report/export পরবর্তী ধাপে যুক্ত হবে।", fields: [
    { key: "report_name", label: "রিপোর্টের নাম", required: true }, { key: "period", label: "সময়কাল" }, { key: "category", label: "বিভাগ", options: ["Academic", "Attendance", "Assessment", "Inventory", "Finance", "Stipend"] }, { key: "notes", label: "বিবরণ", type: "textarea" }
  ] }
};

export const moduleKeys = Object.keys(erpModules) as ErpModuleKey[];
export function isErpModule(value: string): value is ErpModuleKey {
  return Object.prototype.hasOwnProperty.call(erpModules, value);
}
