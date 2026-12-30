"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export async function signInStudent(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_PATTERN.test(email) || email.length > 254 || password.length < 8 || password.length > 128) {
    redirect("/student/login?error=invalid");
  }

  let supabase;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    redirect("/student/login?error=unavailable");
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/student/login?error=invalid");

  const { data: { user } } = await supabase.auth.getUser();
  const linkedEmail = String(user?.email ?? "").trim().toLowerCase();

  if (!user || linkedEmail !== email) {
    await supabase.auth.signOut();
    redirect("/student/login?error=invalid");
  }

  redirect("/student/dashboard");
}

export async function signOutStudent() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/student/login");
}
