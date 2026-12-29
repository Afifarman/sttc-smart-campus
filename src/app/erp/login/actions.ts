"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

export async function signInErp(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/erp/login?error=missing");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/erp/login?error=invalid");
  redirect("/erp/workspace");
}

export async function signOutErp() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/erp/login");
}
