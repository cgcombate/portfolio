import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/case-study";
import { EscapeToHome } from "@/components/escape-to-home";
import { Intro } from "@/components/intro";
import { ProjectIndex } from "@/components/project-index";
import { Skills } from "@/components/skills";
import { portfolio } from "@/data/portfolio";

interface WorkPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return portfolio.projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: WorkPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = portfolio.projects.find((p) => p.slug === slug);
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
  const project = portfolio.projects.find((p) => p.slug === slug);
  if (!project) {
    notFound();
  }

  return (
    <div className="split-container grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,816px)_minmax(0,1fr)] md:items-start">
      <main id="main" className="hidden min-w-0 md:block">
        <Intro hero={portfolio.hero} />
        <ProjectIndex projects={portfolio.projects} activeSlug={project.slug} />
        <Skills
          technicalSkills={portfolio.technicalSkills}
          softSkills={portfolio.softSkills}
        />
      </main>
      <aside
        aria-label={project.title}
        className="min-w-0 py-6 md:sticky md:top-6 md:border-l md:border-rule md:pl-8"
      >
        <EscapeToHome />
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/"
            className="touch-target interactive-fill text-[0.75rem] text-muted no-underline hover:text-accent"
          >
            [close]
          </Link>
        </div>
        <CaseStudy project={project} />
      </aside>
    </div>
  );
}
