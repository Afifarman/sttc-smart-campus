"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import { erpModules, isErpModule } from "./module-config";

function readPayload(formData: FormData, moduleKey: keyof typeof erpModules) {
  const payload: Record<string, string | number | null> = {};
  for (const field of erpModules[moduleKey].fields) {
    const raw = String(formData.get(field.key) ?? "").trim();
    if (field.required && !raw) throw new Error(`${field.label} আবশ্যক।`);
    payload[field.key] = raw === "" ? null : field.type === "number" ? Number(raw) : raw;
    if (field.type === "number" && raw !== "" && !Number.isFinite(Number(raw))) throw new Error(`${field.label} সঠিক সংখ্যা হতে হবে।`);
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
  const payload = readPayload(formData, moduleKey);
  const { data: membership } = await supabase.from("erp_user_roles").select("institute_id").eq("user_id", user.id).eq("is_active", true).limit(1).single();
  if (!membership?.institute_id) throw new Error("এই account-এ সক্রিয় STTC ERP role নেই।");
  const id = String(formData.get("id") ?? "").trim();
  const record = { title, payload, updated_by: user.id, status: String(formData.get("record_status") ?? "active") };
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
  if (!isErpModule(moduleKey) || !id) throw new Error("অবৈধ রেকর্ড।");
  const { supabase, user } = await requireUser();
  const { data: membership } = await supabase.from("erp_user_roles").select("institute_id").eq("user_id", user.id).eq("is_active", true).limit(1).single();
  if (!membership?.institute_id) throw new Error("এই account-এ সক্রিয় STTC ERP role নেই।");
  const { error } = await supabase.from("erp_records").update({ archived_at: new Date().toISOString(), updated_by: user.id }).eq("id", id).eq("module_key", moduleKey).eq("institute_id", membership.institute_id);
  if (error) throw new Error(error.message);
  revalidatePath(`/erp/${moduleKey}`);
  redirect(`/erp/${moduleKey}?archived=1`);
}
