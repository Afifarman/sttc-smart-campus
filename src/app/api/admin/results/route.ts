import { neon } from "@neondatabase/serverless";
import ExcelJS from "exceljs";
import { Readable } from "node:stream";
import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validateImportRows } from "@/lib/results/import-validation";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const MAX_BYTES=4*1024*1024;
const MAX_ROWS=5000;
const ADMIN_ROLES=["super_admin","institute_admin"];
const json=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"no-store, max-age=0"}});

async function requireAdmin(){
 const supabase=await createSupabaseServerClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)return {ok:false as const,status:401,message:"অনুগ্রহ করে ERP Staff Login করুন।"};
 const {data:roles,error:roleError}=await supabase.from("erp_user_roles").select("role_key")
  .eq("user_id",user.id).eq("is_active",true).in("role_key",ADMIN_ROLES);
 if(roleError||!roles?.length)return {ok:false as const,status:403,message:"শুধু STTC Institute Admin বা Super Admin ফলাফল পরিচালনা করতে পারবেন।"};
 return {ok:true as const,user};
}
function database(){
 const url=process.env.RESULTS_ADMIN_DATABASE_URL;
 if(!url)throw new Error("Preview admin database connection is not configured.");
 return neon(url);
}
async function parseFile(file:File){
 const ext=file.name.toLowerCase().split(".").pop();
 if(!["csv","xlsx"].includes(ext??""))throw new Error("শুধু .xlsx অথবা .csv ফাইল গ্রহণ করা হবে।");
 if(!file.size||file.size>MAX_BYTES)throw new Error("ফাইল খালি অথবা ৪ MB সীমার বেশি।");
 const bytes=Buffer.from(await file.arrayBuffer());
 const book=new ExcelJS.Workbook();
 if(ext==="xlsx")await book.xlsx.load(bytes as unknown as Parameters<typeof book.xlsx.load>[0]);
 else await book.csv.read(Readable.from([bytes.toString("utf8")]));
 const sheet=book.worksheets[0];
 if(!sheet||sheet.rowCount<2)throw new Error("ফাইলে header এবং অন্তত একটি ফলাফলের row থাকতে হবে।");
 if(sheet.rowCount>MAX_ROWS+1)throw new Error("ফাইলে ৫,০০০টির বেশি row আছে।");
 const positions=new Map<string,number>();
 (sheet.getRow(1).values as unknown[]).forEach((v,i)=>{if(i>0&&v!=null)positions.set(String(v).toLowerCase().replace(/[^a-z0-9]/g,""),i);});
 const required=[["registrationnumber","registrationno","registration","regno","regnumber"],["fullname","studentname","traineename","name"],["examname","examination","assessmentname"],["examyear","year","examinationyear"],["coursename","course","trade"],["outcome","passfail","result","status"]];
 if(required.some(names=>!names.some(name=>positions.has(name))))throw new Error("Template অনুযায়ী Registration Number, Full Name, Exam Name, Exam Year, Course Name ও Outcome column দিন।");
 const records:Array<Record<string,unknown>>=[];
 for(let n=2;n<=sheet.rowCount;n++){
  const row=sheet.getRow(n); if(row.cellCount===0)continue;
  const record:Record<string,unknown>={};
  for(const [name,col] of positions)record[name]=row.getCell(col).text;
  if(Object.values(record).some(v=>String(v??"").trim()!==""))records.push(record);
 }
 if(!records.length)throw new Error("ফাইলে কোনো ফলাফলের row নেই।");
 if(records.length>MAX_ROWS)throw new Error("একবারে সর্বোচ্চ ৫,০০০টি row Import করা যাবে।");
 return records;
}

export async function GET(request:NextRequest){
 const auth=await requireAdmin(); if(!auth.ok)return json({success:false,message:auth.message},auth.status);
 const sql=database(); const batchId=request.nextUrl.searchParams.get("batchId");
 try{
  if(batchId){
   if(!/^[0-9a-f-]{36}$/i.test(batchId))return json({success:false,message:"সঠিক Batch ID দিন।"},422);
   const [batches,rows]=await Promise.all([
    sql`SELECT b.*,(SELECT count(*)::int FROM public.result_import_rows r WHERE r.batch_id=b.id AND r.status='approved') AS approved_rows,(SELECT count(*)::int FROM public.result_import_rows r WHERE r.batch_id=b.id AND r.status='published') AS published_rows FROM public.result_import_batches b WHERE b.id=${batchId} LIMIT 1`,
    sql`SELECT row_number,registration_number,full_name,exam_name,exam_year,course_name,batch_name,grade,gpa,outcome,certificate_number,validation_errors,status FROM public.result_import_rows WHERE batch_id=${batchId} ORDER BY row_number LIMIT ${MAX_ROWS}`
   ]);
   if(!batches.length)return json({success:false,message:"Import Batch পাওয়া যায়নি।"},404);
   return json({success:true,data:{batch:batches[0],rows}});
  }
  const batches=await sql`SELECT b.*,(SELECT count(*)::int FROM public.result_import_rows r WHERE r.batch_id=b.id AND r.status='approved') AS approved_rows,(SELECT count(*)::int FROM public.result_import_rows r WHERE r.batch_id=b.id AND r.status='published') AS published_rows FROM public.result_import_batches b ORDER BY b.created_at DESC LIMIT 30`;
  return json({success:true,data:{batches}});
 }catch{return json({success:false,message:"Import history পড়া যায়নি। Preview database configuration যাচাই করুন।"},500);}
}

export async function POST(request:NextRequest){
 const auth=await requireAdmin(); if(!auth.ok)return json({success:false,message:auth.message},auth.status);
 const sql=database();
 try{
  if(request.headers.get("content-type")?.includes("multipart/form-data")){
   const form=await request.formData(); const file=form.get("file");
   if(!(file instanceof File))return json({success:false,message:"Excel/CSV ফাইল নির্বাচন করুন।"},422);
   const rows=validateImportRows(await parseFile(file));
   const regs=[...new Set(rows.map(r=>r.registrationNumber).filter(Boolean))];
   if(regs.length){
    const registrationJson=JSON.stringify(regs);
    const existingStudents=await sql`SELECT registration_number,full_name FROM public.result_students WHERE upper(registration_number) = ANY(ARRAY(SELECT jsonb_array_elements_text(${registrationJson}::jsonb)))`;
    const existingResults=await sql`SELECT s.registration_number,r.exam_name,r.exam_year FROM public.results r JOIN public.result_students s ON s.id=r.student_id WHERE upper(s.registration_number) = ANY(ARRAY(SELECT jsonb_array_elements_text(${registrationJson}::jsonb)))`;
    const certificateNumbers=[...new Set(rows.map(r=>r.certificateNumber).filter((v):v is string=>Boolean(v)))];
    const certificateJson=JSON.stringify(certificateNumbers.map(v=>v.toLowerCase()));
    const existingCertificates=certificateNumbers.length?await sql`SELECT certificate_number FROM public.results WHERE lower(certificate_number) = ANY(ARRAY(SELECT jsonb_array_elements_text(${certificateJson}::jsonb)))`:[];
    const certificateSet=new Set(existingCertificates.map(r=>String(r.certificate_number).toLowerCase()));
    const names=new Map(existingStudents.map(r=>[String(r.registration_number).toUpperCase(),String(r.full_name).toLowerCase()]));
    const keys=new Set(existingResults.map(r=>[String(r.registration_number).toUpperCase(),String(r.exam_name).toLowerCase(),Number(r.exam_year)].join("|")));
    for(const row of rows){if(row.validationErrors.length)continue;const oldName=names.get(row.registrationNumber);if(oldName&&oldName!==row.fullName.toLowerCase())row.validationErrors.push("এই Registration Number-এর বিদ্যমান Student Name-এর সঙ্গে মিল নেই।");if(keys.has([row.registrationNumber,row.examName.toLowerCase(),row.examYear].join("|")))row.validationErrors.push("এই শিক্ষার্থী ও পরীক্ষার ফলাফল Database-এ আগে থেকেই আছে।");if(row.certificateNumber&&certificateSet.has(row.certificateNumber.toLowerCase()))row.validationErrors.push("এই Certificate Number Database-এ আগে থেকেই আছে।");if(row.validationErrors.length)row.status="invalid";}
   }
   const valid=rows.filter(r=>r.status==="pending_review").length, invalid=rows.length-valid;
   const [batch]=await sql`INSERT INTO public.result_import_batches(source_filename,uploaded_by,uploaded_by_email,status,total_rows,valid_rows,invalid_rows) VALUES(${file.name.slice(0,255)},${auth.user.id},${auth.user.email??null},'review_required',${rows.length},${valid},${invalid}) RETURNING id`;
   const id=String(batch.id);
   const data=rows.map(r=>({row_number:r.rowNumber,registration_number:r.registrationNumber,full_name:r.fullName,exam_name:r.examName,exam_year:r.examYear,course_name:r.courseName,batch_name:r.batchName,grade:r.grade,gpa:r.gpa,outcome:r.outcome,certificate_number:r.certificateNumber,validation_errors:JSON.stringify(r.validationErrors),status:r.status}));
   await sql`INSERT INTO public.result_import_rows(batch_id,row_number,registration_number,full_name,exam_name,exam_year,course_name,batch_name,grade,gpa,outcome,certificate_number,validation_errors,status) SELECT ${id}::uuid,x.row_number,x.registration_number,x.full_name,x.exam_name,x.exam_year,x.course_name,x.batch_name,x.grade,x.gpa,x.outcome,x.certificate_number,x.validation_errors::jsonb,x.status FROM jsonb_to_recordset(${JSON.stringify(data)}::jsonb) AS x(row_number integer,registration_number text,full_name text,exam_name text,exam_year integer,course_name text,batch_name text,grade text,gpa numeric,outcome text,certificate_number text,validation_errors text,status text)`;
   await sql`INSERT INTO public.result_audit_log(batch_id,actor_id,actor_email,action,details) VALUES(${id}::uuid,${auth.user.id},${auth.user.email??null},'IMPORT',${JSON.stringify({filename:file.name,totalRows:rows.length,validRows:valid,invalidRows:invalid})}::jsonb)`;
   return json({success:true,data:{batchId:id,totalRows:rows.length,validRows:valid,invalidRows:invalid}},201);
  }
  const body=await request.json() as {action?:string;batchId?:string;reason?:string};
  const {action,batchId}=body;
  if(!batchId||!/^[0-9a-f-]{36}$/i.test(batchId))return json({success:false,message:"সঠিক Import Batch নির্বাচন করুন।"},422);
  const [batch]=await sql`SELECT * FROM public.result_import_batches WHERE id=${batchId} LIMIT 1`;
  if(!batch)return json({success:false,message:"Import Batch পাওয়া যায়নি।"},404);
  if(action==="approve"){
   if(batch.status!=="review_required"||Number(batch.invalid_rows)!==0||Number(batch.valid_rows)!==Number(batch.total_rows)||Number(batch.total_rows)===0)return json({success:false,message:"সব row বৈধ হতে হবে। Invalid row সংশোধন করে নতুন ফাইল Import করুন।"},409);
   await sql`SELECT private.approve_result_import_batch(${batchId}::uuid,${auth.user.id},${auth.user.email??""}) AS approved_count`;
   return json({success:true,message:"Import Batch অনুমোদিত হয়েছে। Publish করার আগে আবার যাচাই করুন।"});
  }
  if(action==="reject"){
   if(["published","rejected"].includes(String(batch.status)))return json({success:false,message:"এই Batch আর Reject করা যাবে না।"},409);
   const reason=String(body.reason??"").trim().slice(0,500);
   await sql`UPDATE public.result_import_rows SET status='rejected' WHERE batch_id=${batchId} AND status <> 'published'`;
   await sql`UPDATE public.result_import_batches SET status='rejected',reviewed_at=now() WHERE id=${batchId}`;
   await sql`INSERT INTO public.result_audit_log(batch_id,actor_id,actor_email,action,details) VALUES(${batchId}::uuid,${auth.user.id},${auth.user.email??null},'REJECT',${JSON.stringify({reason})}::jsonb)`;
   return json({success:true,message:"Import Batch Reject করা হয়েছে।"});
  }
  if(action==="publish"){
   if(batch.status!=="approved")return json({success:false,message:"শুধু Approved Batch Publish করা যাবে।"},409);
   const [published]=await sql`SELECT private.publish_result_import_batch(${batchId}::uuid,${auth.user.id},${auth.user.email??""}) AS published_count`;
   return json({success:true,message:"অনুমোদিত ফলাফল Public Result Portal-এ প্রকাশিত হয়েছে।",data:{publishedRows:Number(published.published_count)}});
  }
  return json({success:false,message:"অজানা action।"},422);
 }catch(error){
  const message=error instanceof Error?error.message:"";
  if(["শুধু","ফাইল","Template","সর্বোচ্চ"].some(part=>message.includes(part)))return json({success:false,message},422);
  return json({success:false,message:"ফলাফল পরিচালনায় সমস্যা হয়েছে। ফাইল, role ও Preview database configuration যাচাই করুন।"},500);
 }
}
