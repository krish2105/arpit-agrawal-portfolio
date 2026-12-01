import { CaseStudyPage, caseStudyMetadata } from "@/components/case-study/case-study-page";

export const metadata = caseStudyMetadata("partproof");

export default function Page() {
  return <CaseStudyPage slug="partproof" />;
}
