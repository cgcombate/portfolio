import type { SoftSkill, TechnicalSkill } from "@/data/schema";
import { visibleItems } from "@/lib/content";
import { ProficiencyBar } from "./proficiency-bar";

interface SkillsProps {
  technicalSkills: TechnicalSkill[];
  softSkills: SoftSkill[];
}

/** Two-column stack and engineering principles section. */
export function Skills({ technicalSkills, softSkills }: SkillsProps) {
  const visibleTechnical = visibleItems(technicalSkills, (s) => s.name);
  const visibleSoft = visibleItems(softSkills, (s) => s.principle);
  if (visibleTechnical.length === 0 && visibleSoft.length === 0) return null;

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="border-t border-rule pt-8 pb-10"
    >
      <h2 id="skills-heading" className="sr-only">
        Skills and principles
      </h2>
      <div className="grid gap-10 sm:grid-cols-2">
        {visibleTechnical.length > 0 ? (
          <div>
            <h3 className="m-0 text-[0.75rem] font-normal text-muted">
              ./stack
            </h3>
            <ul className="mt-3 list-none p-0">
              {visibleTechnical.map((skill) => (
                <ProficiencyBar
                  key={skill.name}
                  name={skill.name}
                  level={skill.level}
                />
              ))}
            </ul>
          </div>
        ) : null}

        {visibleSoft.length > 0 ? (
          <div id="principles">
            <h3 className="m-0 text-[0.75rem] font-normal text-muted">
              ./principles
            </h3>
            <ol className="mt-3 list-none space-y-2 p-0 text-[0.8125rem] leading-[1.65] text-fg">
              {visibleSoft.map((item, index) => (
                <li key={item.principle} className="flex gap-3">
                  <span className="text-muted">{index + 1}.</span>
                  <span>{item.principle}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>
    </section>
  );
}
