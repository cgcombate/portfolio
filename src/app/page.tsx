import { Intro } from "@/components/intro";
import { ProjectIndex } from "@/components/project-index";
import { Skills } from "@/components/skills";
import { portfolio } from "@/data/portfolio";

export default function HomePage() {
  return (
    <main id="main" className="site-container">
      <Intro hero={portfolio.hero} />
      <ProjectIndex projects={portfolio.projects} />
      <Skills
        technicalSkills={portfolio.technicalSkills}
        softSkills={portfolio.softSkills}
      />
    </main>
  );
}
