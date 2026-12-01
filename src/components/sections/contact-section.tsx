import { ArrowUpRight, Download } from "lucide-react";
import { person } from "@/data/portfolio";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/brand-icons";
import { CopyEmailButton } from "@/components/ui/copy-email-button";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { SectionShell } from "./section-shell";

export function ContactSection() {
  const links = [
    { label: "LinkedIn", href: person.links.linkedin, icon: LinkedInIcon, external: true },
    { label: "GitHub", href: person.links.github, icon: GitHubIcon, external: true },
  ];
  return (
    <SectionShell id="contact" scene="contact" className="pb-16 md:pb-24">
      <SectionHeading
        id="contact"
        eyebrow="Contact"
        title="Let’s talk about AI, data and software."
        intro="Internships, collaborations or a conversation about building something useful. My inbox is open."
      />
      <Reveal>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${person.email}`}
            className="group inline-flex max-w-full items-center gap-3 rounded-2xl bg-lime px-5 py-4 font-display text-[clamp(1.3rem,0.9rem+2vw,2.4rem)] font-bold tracking-[-0.02em] break-all text-on-lime ring-1 ring-line transition-transform hover:-translate-y-0.5"
            data-testid="contact-email"
          >
            {person.email}
            <ArrowUpRight className="size-6 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </a>
          <CopyEmailButton email={person.email} />
        </div>
        <ul className="mt-8 flex flex-wrap gap-3">
          {links.map(({ label, href, icon: Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 font-medium transition-colors hover:bg-surface-2"
              >
                <Icon className="size-4" />
                {label}
                <span className="sr-only">(opens in a new tab)</span>
                <ArrowUpRight className="size-4 text-muted" aria-hidden />
              </a>
            </li>
          ))}
          <li>
            <a
              href={person.links.resume}
              download
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 font-medium transition-colors hover:bg-surface-2"
            >
              <Download className="size-4" aria-hidden />
              Résumé <span className="sr-only">(PDF)</span>
            </a>
          </li>
        </ul>
        <p className="mt-10 label-mono">
          {person.location} · {person.coordinates}
        </p>
      </Reveal>
    </SectionShell>
  );
}
