import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./supabase/server";

export async function getStudentPortalData() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/student/login");

  const traineeId = String(user.user_metadata?.trainee_id ?? "").trim().toUpperCase();
  if (!/^STTC-[0-9]{4}-[0-9]{4}$/.test(traineeId)) {
    await supabase.auth.signOut();
    redirect("/student/login?error=invalid");
  }

  const { data: assignment, error: assignmentError } = await supabase
    .from("erp_user_roles")
    .select("id")
    .eq("user_id", user.id)
    .eq("role_key", "trainee")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  if (assignmentError || !assignment) {
    return { supabase, user, traineeId, profile: null, accessReady: false };
  }

  const { data: profile, error: profileError } = await supabase
    .from("erp_records")
    .select("id,title,payload,status")
    .eq("module_key", "students")
    .eq("subject_user_id", user.id)
    .is("archived_at", null)
    .maybeSingle();

  return {
    supabase,
    user,
    traineeId,
    profile: profileError ? null : profile,
    accessReady: true
  };
}
