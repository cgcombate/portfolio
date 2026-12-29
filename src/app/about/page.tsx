import type { Metadata } from "next";
import { AboutContents } from "@/components/about-contents";
import { Skills } from "@/components/skills";
import { portfolio } from "@/data/portfolio";

export const metadata: Metadata = {
  title: `About — ${portfolio.hero.name}`,
  description: portfolio.hero.about,
};

export default function AboutPage() {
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
            <p className="mt-3 max-w-[62ch] text-[0.8125rem] leading-[1.65] text-fg">
              {portfolio.hero.about}
            </p>
            <p className="mt-3 text-[0.75rem] leading-[1.4] text-muted">
              status: {portfolio.hero.availability.note}
            </p>
          </section>

          <Skills
            technicalSkills={portfolio.technicalSkills}
            softSkills={portfolio.softSkills}
          />
        </div>
      </div>
    </main>
  );
}
