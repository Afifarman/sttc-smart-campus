import "./admission.css";
import AdmissionPage from "../../components/AdmissionPage";

export default async function Page({
  searchParams
}: {
  searchParams: Promise<{ course?: string | string[] }>;
}) {
  const params = await searchParams;
  const selectedCourse = Array.isArray(params.course) ? params.course[0] ?? "" : params.course ?? "";
  return <AdmissionPage selectedCourse={selectedCourse.slice(0, 120)} />;
}
