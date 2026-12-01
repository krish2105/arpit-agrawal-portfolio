import { certifications, education, person } from "@/data/portfolio";
import { ScrollDirector } from "@/components/layout/scroll-director";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AboutSection } from "@/components/sections/about-section";
import { BeyondSection } from "@/components/sections/beyond-section";
import { ContactSection } from "@/components/sections/contact-section";
import { EducationSection } from "@/components/sections/education-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { HeroSection } from "@/components/sections/hero-section";
import { ToolkitSection } from "@/components/sections/toolkit-section";
import { WorkSection } from "@/components/sections/work-section";
import { SceneLoader } from "@/components/three/scene-loader";
import { RevealObserver } from "@/components/ui/reveal-observer";

/** Person structured data, limited to facts shown publicly on this page. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  email: `mailto:${person.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Dubai", addressCountry: "AE" },
  sameAs: [person.links.linkedin, person.links.github],
  alumniOf: education.slice(1).map((e) => ({ "@type": "EducationalOrganization", name: e.school })),
  affiliation: { "@type": "EducationalOrganization", name: education[0].school },
  hasCredential: certifications.map((c) => ({
    "@type": "EducationalOccupationalCredential",
    name: c.title,
    recognizedBy: { "@type": "Organization", name: c.issuer },
  })),
};

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <ScrollDirector />
      <RevealObserver />
      <SceneLoader />
      <main id="main" tabIndex={-1} className="outline-none">
        <HeroSection />
        <AboutSection />
        <ExperienceSection />
        <WorkSection />
        <ToolkitSection />
        <EducationSection />
        <BeyondSection />
        <ContactSection />
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
