import { NextResponse } from "next/server";
export const dynamic="force-dynamic";
const csv="registration_number,full_name,exam_name,exam_year,course_name,batch_name,grade,gpa,outcome,certificate_number\n";
export async function GET(){return new NextResponse(csv,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="sttc-results-template.csv"',"Cache-Control":"no-store"}});}
