import PublicSection, { type SectionKey } from "../../components/PublicSection";

export default function Page() {
  return <PublicSection section={"about" as SectionKey} />;
}
