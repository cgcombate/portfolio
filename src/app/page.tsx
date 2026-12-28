import { Intro } from "@/components/intro";
import { ProjectIndex } from "@/components/project-index";
import { portfolio } from "@/data/portfolio";

export default function HomePage() {
  return (
    <main id="main" className="site-container">
      <Intro hero={portfolio.hero} />
      <ProjectIndex projects={portfolio.projects} />
    </main>
  );
}
