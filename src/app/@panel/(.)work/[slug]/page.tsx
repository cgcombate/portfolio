import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/case-study";
import { EscapeToHome } from "@/components/escape-to-home";
import { portfolio } from "@/data/portfolio";

interface InterceptedWorkPageProps {
  params: Promise<{ slug: string }>;
}

export default async function InterceptedWorkPage({
  params,
}: InterceptedWorkPageProps) {
  const { slug } = await params;
  const project = portfolio.projects.find((p) => p.slug === slug);
  if (!project) {
    notFound();
  }

  return (
    <aside
      aria-label={project.title}
      data-case-study-panel=""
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
  );
}
