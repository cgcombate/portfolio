import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/case-study";
import { EscapeToHome } from "@/components/escape-to-home";
import { ProjectIndex } from "@/components/project-index";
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
    <main id="main" className="split-container py-6">
      <EscapeToHome />
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/"
          className="touch-target interactive-fill text-[0.75rem] text-muted no-underline hover:text-accent"
        >
          [back to index]
        </Link>
      </div>
      <div className="grid gap-10 md:grid-cols-[minmax(320px,1fr)_minmax(360px,1.1fr)] md:items-start">
        <div className="hidden md:block">
          <ProjectIndex
            projects={portfolio.projects}
            activeSlug={project.slug}
          />
        </div>
        <div className="border-t border-rule pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-8">
          <CaseStudy project={project} />
        </div>
      </div>
    </main>
  );
}
