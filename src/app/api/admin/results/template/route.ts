import { NextResponse } from "next/server";
export const dynamic="force-dynamic";
const csv="registration_number,full_name,exam_name,exam_year,course_name,batch_name,grade,gpa,outcome,certificate_number\nRPL-IS-BBSP-L3-001896,Example Trainee,Sample Assessment,2026,Building Construction Level 3,Batch A,A,4.50,PASS,STTC-2026-0001\n";
export async function GET(){return new NextResponse(csv,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="sttc-results-template.csv"',"Cache-Control":"no-store"}});}
