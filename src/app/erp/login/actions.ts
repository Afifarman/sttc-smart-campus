"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

export async function signInErp(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/erp/login?error=missing");

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) redirect("/erp/login?error=invalid");

    const { data: assignments, error: roleError } = await supabase
      .from("erp_user_roles")
      .select("id")
      .eq("user_id", data.user.id)
      .eq("is_active", true)
      .limit(1);

    if (roleError || !assignments?.length) {
      await supabase.auth.signOut();
      redirect("/erp/login?error=unassigned");
    }
  } catch (error) {
    // Next.js redirect() throws internally; preserve intentional redirects.
    if (error && typeof error === "object" && "digest" in error) throw error;
    redirect("/erp/login?error=unavailable");
  }

  redirect("/erp/workspace");
}

export async function signOutErp() {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } catch {
    // A missing Preview configuration must not prevent the user from reaching login.
  }
  redirect("/erp/login");
}
