import { Intro } from "@/components/intro";
import { ProjectIndex } from "@/components/project-index";
import { portfolio } from "@/data/portfolio";
import { isProjectVisible } from "@/lib/content";

const visibleProjects = portfolio.projects.filter(isProjectVisible);

export default function HomePage() {
  return (
    <main id="main" tabIndex={-1} className="site-container">
      <Intro hero={portfolio.hero} />
      <ProjectIndex projects={visibleProjects} />
    </main>
  );
}