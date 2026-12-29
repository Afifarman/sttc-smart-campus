"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import { erpModules, isErpModule } from "./module-config";
import { isAllowedErpRecordStatus, isValidErpRecordId, isValidErpTitle, validateErpPayload } from "./validation";

function readPayload(formData: FormData, moduleKey: keyof typeof erpModules) {
  return validateErpPayload(formData, erpModules[moduleKey].fields);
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
  if (!isValidErpTitle(title)) throw new Error("রেকর্ডের শিরোনাম ১ থেকে ১৬০ অক্ষরের মধ্যে হতে হবে।");
  const payload = readPayload(formData, moduleKey);
  const { data: membership } = await supabase.from("erp_user_roles").select("institute_id").eq("user_id", user.id).eq("is_active", true).limit(1).single();
  if (!membership?.institute_id) throw new Error("এই account-এ সক্রিয় STTC ERP role নেই।");
  const id = String(formData.get("id") ?? "").trim();
  if (id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new Error("রেকর্ড ID সঠিক নয়।");
  const recordStatus = String(formData.get("record_status") ?? "active");
  if (!isAllowedErpRecordStatus(recordStatus)) throw new Error("রেকর্ডের status বৈধ নয়।");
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
  if (!isErpModule(moduleKey) || !isValidErpRecordId(id)) throw new Error("অবৈধ রেকর্ড।");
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
