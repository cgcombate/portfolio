import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/case-study";
import { EscapeToHome } from "@/components/escape-to-home";
import { Intro } from "@/components/intro";
import { ProjectIndex } from "@/components/project-index";
import { portfolio } from "@/data/portfolio";
import { isProjectVisible } from "@/lib/content";

interface WorkPageProps {
  params: Promise<{ slug: string }>;
}

const visibleProjects = portfolio.projects.filter(isProjectVisible);

export function generateStaticParams() {
  return visibleProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: WorkPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = visibleProjects.find((p) => p.slug === slug);
  if (!project) {
    return { title: `Not found — ${portfolio.hero.name}` };
  }
  return {
    title: `${project.title} — ${portfolio.hero.name}`,
    description: project.problem,
  };
}

export default async function WorkPage({ params }: WorkPageProps) {
  const { slug } = await params;
  const project = visibleProjects.find((p) => p.slug === slug);
  if (!project) {
    notFound();
  }

  return (
    <main
      id="main"
      tabIndex={-1}
      className="desktop-pane-split split-container grid gap-10 md:grid-cols-2 md:items-start lg:px-0 lg:gap-0"
    >
      <div className="site-container desktop-work-left hidden min-w-0 md:block">
        <Intro hero={portfolio.hero} />
        <ProjectIndex projects={visibleProjects} activeSlug={project.slug} />
      </div>
      <aside
        role="region"
        aria-label={project.title}
        tabIndex={0}
        className="desktop-work-right min-w-0 py-6 md:sticky md:top-14 md:border-l md:border-rule md:pl-8 lg:static lg:px-8"
      >
        <EscapeToHome />
        <CaseStudy project={project} />
      </aside>
    </main>
  );
}
