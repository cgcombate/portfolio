import type { CSSProperties } from "react";
import Link from "next/link";
import type { Project } from "@/data/schema";
import { ActiveProjectSync } from "./active-project-sync";
import { ProjectKeys } from "./project-keys";
import { ProjectTable } from "./project-table";

interface ProjectIndexProps {
  projects: Project[];
  activeSlug?: string;
}

/** Server-rendered directory table with full-row links; rows scroll on desktop fixed layout. */
export function ProjectIndex({ projects, activeSlug }: ProjectIndexProps) {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="desktop-projects flex min-h-0 flex-1 flex-col pt-2 pb-10"
    >
      <ActiveProjectSync />
      <ProjectKeys />
      <h2 id="work-heading" className="sr-only">
        Work
      </h2>
      <div
        className="desktop-scroll-rows min-h-0"
        tabIndex={0}
        role="region"
        aria-label="Project list"
      >
        <ProjectTable rowCount={projects.length}>
          <thead className="desktop-thead sr-only sm:not-sr-only">
            <tr className="border-b border-rule text-[0.75rem] font-normal uppercase text-muted">
              <th scope="col" className="w-[14%] bg-bg py-2 pr-3 font-normal">
                INDEX
              </th>
              <th scope="col" className="w-[30%] bg-bg py-2 pr-3 font-normal">
                PROJECT
              </th>
              <th scope="col" className="w-[42%] bg-bg py-2 pr-3 font-normal">
                STACK
              </th>
              <th scope="col" className="w-[14%] bg-bg py-2 text-right font-normal">
                YEAR
              </th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project, index) => {
              const indexLabel = String(index + 1).padStart(2, "0");
              const isActive = project.slug === activeSlug;
              return (
                <tr
                  key={project.slug}
                  data-slug={project.slug}
                  data-active={isActive ? "true" : undefined}
                  style={{ "--row-index": index } as CSSProperties}
                  className="project-row relative grid grid-cols-[1fr_auto] border-b border-rule text-[0.8125rem] leading-[1.4] sm:table-row"
                >
                  <td className="hidden py-2 pr-3 text-muted sm:table-cell">
                    {indexLabel}
                  </td>
                  <td className="col-span-2 pt-2.5 pr-0 pb-0.5 sm:col-span-1 sm:table-cell sm:py-2 sm:pr-3">
                    <Link
                      href={`/work/${project.slug}`}
                      aria-current={isActive ? "page" : undefined}
                      className="project-link text-fg no-underline hover:text-accent focus-visible:text-accent"
                    >
                      {project.title}
                    </Link>
                  </td>
                  <td className="pt-0.5 pr-4 pb-2.5 text-[0.75rem] text-muted sm:table-cell sm:py-2 sm:pr-3 sm:text-[0.8125rem]">
                    {project.stack.join(", ")}
                  </td>
                  <td className="pt-0.5 pb-2.5 text-right text-[0.75rem] text-muted sm:table-cell sm:py-2 sm:text-[0.8125rem]">
                    {project.year}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </ProjectTable>
      </div>
      <p
        id="work-keyboard-hint"
        className="keyboard-hint mt-2 text-[0.75rem] leading-[1.4] text-muted"
      >
        ↑↓ or j k to move, enter to open
      </p>
    </section>
  );
}
