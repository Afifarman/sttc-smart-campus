import StudentPortal from "../../../components/StudentPortal";

export const metadata = { title: "Student Login" };

export default async function StudentLoginPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return <StudentPortal mode="login" loginError={params.error} />;
}
