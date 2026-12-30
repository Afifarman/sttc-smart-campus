import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import ResultsAdmin from "@/components/admin/ResultsAdmin";
import "./admin-results.css";
export const metadata={title:"Admin Result Management"};
export const dynamic="force-dynamic";
export default async function AdminResultsPage(){const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/erp/login");const {data:roles,error}=await supabase.from("erp_user_roles").select("role_key").eq("user_id",user.id).eq("is_active",true).in("role_key",["super_admin","institute_admin"]);if(error||!roles?.length)return <main className="result-admin-shell"><section className="result-admin-denied"><h1>অনুমতি নেই</h1><p>এই পেজ শুধু STTC Institute Admin ও Super Admin-এর জন্য।</p><Link href="/erp/workspace">ERP Workspace-এ ফিরুন</Link></section></main>;return <ResultsAdmin email={user.email??""}/>;}
