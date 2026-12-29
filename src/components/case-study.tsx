import Link from "next/link";
import type { Project } from "@/data/schema";

interface CaseStudyProps {
  project: Project;
}

/** Case study detail panel rendering problem, solution, impact, stack, and links. */
export function CaseStudy({ project }: CaseStudyProps) {
  return (
    <article aria-labelledby="case-study-title" className="text-[0.8125rem] leading-[1.65]">
      <header className="border-b border-rule pb-3">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1
            id="case-study-title"
            className="m-0 text-[0.9375rem] font-semibold text-fg"
          >
            {project.title}
          </h1>
          <div className="flex items-baseline gap-4">
            <span className="text-[0.75rem] text-muted">{project.year}</span>
            <Link
              href="/"
              className="touch-target slot-link text-[0.75rem] text-muted no-underline"
            >
              <span className="slot-text">
                <span className="slot-primary">[close]</span>
                <span className="slot-clone" aria-hidden="true">
                  [close]
                </span>
              </span>
            </Link>
          </div>
        </div>
      </header>

      {project.liveUrl ? (
        <div className="mt-5">
          <p className="text-[0.75rem] uppercase text-muted">Preview</p>
          <div className="mt-2 border border-rule bg-bg">
            <iframe
              src={project.liveUrl}
              title={`${project.title} live preview`}
              loading="lazy"
              className="block h-[320px] w-full bg-bg"
            />
          </div>
        </div>
      ) : null}

      <dl className="mt-5 space-y-5">
        <div>
          <dt className="text-[0.75rem] uppercase text-muted">Problem</dt>
          <dd className="mt-1 ml-0 max-w-[62ch] text-fg">{project.problem}</dd>
        </div>

        <div>
          <dt className="text-[0.75rem] uppercase text-muted">Solution</dt>
          <dd className="mt-1 ml-0 max-w-[62ch] text-fg">{project.solution}</dd>
        </div>

        <div>
          <dt className="text-[0.75rem] uppercase text-muted">Impact</dt>
          <dd className="mt-1 ml-0 max-w-[62ch] text-fg">{project.impact}</dd>
        </div>

        <div>
          <dt className="text-[0.75rem] uppercase text-muted">Stack</dt>
          <dd className="mt-1 ml-0 text-fg">{project.stack.join(", ")}</dd>
        </div>
      </dl>

      {(project.liveUrl || project.repoUrl) && (
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-rule pt-4">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="touch-target interactive-fill text-[0.75rem] text-accent no-underline"
            >
              live
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="touch-target interactive-fill text-[0.75rem] text-accent no-underline"
            >
              repo
            </a>
          )}
        </div>
      )}
    </article>
  );
}
