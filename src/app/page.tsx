import { Intro } from "@/components/intro";
import { ProjectIndex } from "@/components/project-index";
import { portfolio } from "@/data/portfolio";
import { isProjectVisible } from "@/lib/content";

export default function HomePage() {
  const visibleProjects = portfolio.projects.filter(isProjectVisible);
  return (
    <main id="main" tabIndex={-1} className="site-container desktop-pane-left">
      <Intro hero={portfolio.hero} />
      <ProjectIndex projects={visibleProjects} />
    </main>
  );
}
