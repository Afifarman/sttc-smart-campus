"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

const TRAINEE_ID_PATTERN = /^STTC-[0-9]{4}-[0-9]{4}$/;

function studentAuthEmail(traineeId: string) {
  return `${traineeId.toLowerCase()}@students.sttc.invalid`;
}

export async function signInStudent(formData: FormData) {
  const traineeId = String(formData.get("traineeId") ?? "").trim().toUpperCase();
  const password = String(formData.get("password") ?? "");

  if (!TRAINEE_ID_PATTERN.test(traineeId) || password.length < 8 || password.length > 128) {
    redirect("/student/login?error=invalid");
  }

  let supabase;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    redirect("/student/login?error=unavailable");
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: studentAuthEmail(traineeId),
    password
  });

  if (error) {
    redirect("/student/login?error=invalid");
  }

  const { data: { user } } = await supabase.auth.getUser();
  const linkedTraineeId = String(user?.user_metadata?.trainee_id ?? "").trim().toUpperCase();

  if (!user || linkedTraineeId !== traineeId) {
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
