import { CaseStudyPage, caseStudyMetadata } from "@/components/case-study/case-study-page";

export const metadata = caseStudyMetadata("sanad");

export default function Page() {
  return <CaseStudyPage slug="sanad" />;
}
