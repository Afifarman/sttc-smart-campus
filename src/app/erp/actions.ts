"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import { erpModules, isErpModule } from "./module-config";

const allowedRecordStatuses = new Set(["active", "draft", "pending", "approved", "rejected", "closed"]);

function readPayload(formData: FormData, moduleKey: keyof typeof erpModules) {
  const payload: Record<string, string | number | null> = {};
  for (const field of erpModules[moduleKey].fields) {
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
      if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(raw) || Number.isNaN(Date.parse(`${raw}T00:00:00Z`))) {
        throw new Error(`${field.label} সঠিক তারিখ হতে হবে।`);
      }
      payload[field.key] = raw;
    } else {
      payload[field.key] = raw === "" ? null : raw;
    }
  }
  return payload;
}

async function requireUser() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/erp/login");
  return { supabase, user };
}

export async function saveErpRecord(formData: FormData) {
  const moduleKey = String(formData.get("module") ?? "");
  if (!isErpModule(moduleKey)) throw new Error("অবৈধ ERP module।");
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("রেকর্ডের শিরোনাম আবশ্যক।");
  if (title.length > 160) throw new Error("রেকর্ডের শিরোনাম সর্বোচ্চ ১৬০ অক্ষর হতে পারবে।");
  const payload = readPayload(formData, moduleKey);
  const { data: membership } = await supabase.from("erp_user_roles").select("institute_id").eq("user_id", user.id).eq("is_active", true).limit(1).single();
  if (!membership?.institute_id) throw new Error("এই account-এ সক্রিয় STTC ERP role নেই।");
  const id = String(formData.get("id") ?? "").trim();
  if (id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new Error("রেকর্ড ID সঠিক নয়।");
  const recordStatus = String(formData.get("record_status") ?? "active");
  if (!allowedRecordStatuses.has(recordStatus)) throw new Error("রেকর্ডের status বৈধ নয়।");
  const record = { title, payload, updated_by: user.id, status: recordStatus };
  const result = id
    ? await supabase.from("erp_records").update(record).eq("id", id).eq("module_key", moduleKey).eq("institute_id", membership.institute_id).select("id").single()
    : await supabase.from("erp_records").insert({ ...record, module_key: moduleKey, institute_id: membership.institute_id, created_by: user.id }).select("id").single();
  if (result.error) throw new Error(result.error.message);
  revalidatePath("/erp");
  revalidatePath(`/erp/${moduleKey}`);
  redirect(`/erp/${moduleKey}?saved=1`);
}

export async function archiveErpRecord(formData: FormData) {
  const moduleKey = String(formData.get("module") ?? "");
  const id = String(formData.get("id") ?? "").trim();
  if (!isErpModule(moduleKey) || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new Error("অবৈধ রেকর্ড।");
  if (formData.get("confirm_archive") !== "yes") throw new Error("Archive করার আগে নিশ্চিতকরণ checkbox নির্বাচন করুন।");
  const { supabase, user } = await requireUser();
  const { data: membership } = await supabase.from("erp_user_roles").select("institute_id").eq("user_id", user.id).eq("is_active", true).limit(1).single();
  if (!membership?.institute_id) throw new Error("এই account-এ সক্রিয় STTC ERP role নেই।");
  const { data: existing, error: readError } = await supabase.from("erp_records").select("id").eq("id", id).eq("module_key", moduleKey).eq("institute_id", membership.institute_id).is("archived_at", null).maybeSingle();
  if (readError) throw new Error(readError.message);
  if (!existing) throw new Error("রেকর্ডটি পাওয়া যায়নি অথবা ইতিমধ্যে archive করা হয়েছে।");
  const { error } = await supabase.from("erp_records").update({ archived_at: new Date().toISOString(), updated_by: user.id }).eq("id", id).eq("module_key", moduleKey).eq("institute_id", membership.institute_id).is("archived_at", null);
  if (error) throw new Error(error.message);
  revalidatePath(`/erp/${moduleKey}`);
  redirect(`/erp/${moduleKey}?archived=1`);
}
