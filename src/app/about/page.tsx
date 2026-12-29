import type { Metadata } from "next";
import { AboutContents } from "@/components/about-contents";
import { Skills } from "@/components/skills";
import { portfolio } from "@/data/portfolio";
import { isTodo, visibleItems } from "@/lib/content";

const aboutText = isTodo(portfolio.hero.about) ? null : portfolio.hero.about;
const visibleTechnical = visibleItems(portfolio.technicalSkills, (s) => s.name);
const visibleSoft = visibleItems(portfolio.softSkills, (s) => s.principle);
const hasSkills = visibleTechnical.length > 0 || visibleSoft.length > 0;

export const metadata: Metadata = {
  title: `About — ${portfolio.hero.name}`,
  description: aboutText ?? portfolio.hero.intro,
};

export default function AboutPage() {
  const note = isTodo(portfolio.hero.availability.note)
    ? null
    : portfolio.hero.availability.note;
  return (
    <main id="main" tabIndex={-1} className="split-container py-8">
      <div className="grid gap-10 md:grid-cols-[200px_minmax(0,1fr)] md:items-start">
        <AboutContents />
        <div className="min-w-0">
          <section id="bio" aria-labelledby="bio-heading" className="pb-8">
            <h1
              id="bio-heading"
              className="m-0 text-[0.75rem] font-normal text-muted"
            >
              Bio
            </h1>
            {aboutText ? (
              <p className="mt-3 max-w-[62ch] text-[0.8125rem] leading-[1.65] text-fg">
                {aboutText}
              </p>
            ) : (
              <p className="mt-3 max-w-[62ch] text-[0.8125rem] leading-[1.65] text-muted">
                {portfolio.hero.intro}
              </p>
            )}
            {note ? (
              <p className="mt-3 text-[0.75rem] leading-[1.4] text-muted">
                status: {note}
              </p>
            ) : null}
          </section>

          {hasSkills ? (
            <Skills
              technicalSkills={portfolio.technicalSkills}
              softSkills={portfolio.softSkills}
            />
          ) : null}
        </div>
      </div>
    </main>
  );
}
