import type { Metadata } from "next";
import { AboutContents } from "@/components/about-contents";
import { PortraitLoader } from "@/components/portrait-loader";
import { Skills } from "@/components/skills";
import { portfolio } from "@/data/portfolio";
import { isTodo } from "@/lib/content";

export const metadata: Metadata = {
  title: `About — ${portfolio.hero.name}`,
  description: isTodo(portfolio.hero.about)
    ? portfolio.hero.intro
    : portfolio.hero.about,
};

export default function AboutPage() {
  const aboutText = isTodo(portfolio.hero.about) ? null : portfolio.hero.about;
  const hasSkills =
    portfolio.technicalSkills.some((s) => !isTodo(s.name)) ||
    portfolio.softSkills.some((s) => !isTodo(s.principle));

  return (
    <main
      id="main"
      tabIndex={-1}
      className="desktop-pane-split desktop-about-split"
    >
      <div className="site-container desktop-work-left min-w-0 py-8">
        <div className="desktop-about-grid grid min-h-0 flex-1 gap-10 md:grid-cols-[200px_minmax(0,1fr)] md:items-start">
          <AboutContents />
          <div
            id="about-scroll"
            tabIndex={0}
            role="region"
            aria-label="About content"
            className="desktop-scroll-content min-w-0"
          >
            <section id="bio" aria-labelledby="bio-heading" className="pb-8">
              <h1
                id="bio-heading"
                className="m-0 text-[0.75rem] font-normal text-muted"
              >
                Bio
              </h1>
              {aboutText ? (
                <p className="mt-3 max-w-[62ch] text-[0.8125rem] leading-[1.65] whitespace-pre-line text-fg">
                  {aboutText}
                </p>
              ) : (
                <p className="mt-3 max-w-[62ch] text-[0.8125rem] leading-[1.65] text-fg">
                  {portfolio.hero.intro}
                </p>
              )}
            </section>

            {hasSkills ? (
              <Skills
                technicalSkills={portfolio.technicalSkills}
                softSkills={portfolio.softSkills}
              />
            ) : null}
          </div>
        </div>
      </div>

      <div className="desktop-work-right desktop-about-portrait min-h-0">
        <PortraitLoader />
      </div>
    </main>
  );
}
