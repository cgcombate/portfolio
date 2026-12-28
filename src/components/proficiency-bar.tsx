import type { TechnicalSkill } from "@/data/schema";

interface ProficiencyBarProps {
  name: string;
  level: TechnicalSkill["level"];
}

const FILLED_COUNT: Record<TechnicalSkill["level"], number> = {
  learning: 3,
  working: 6,
  daily: 8,
  deep: 10,
};

/** Skill row with decorative block bar (aria-hidden) and accessible level word. */
export function ProficiencyBar({ name, level }: ProficiencyBarProps) {
  const filled = FILLED_COUNT[level];
  const bar = `${"█".repeat(filled)}${"░".repeat(10 - filled)}`;

  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-4 py-1 text-[0.8125rem] leading-[1.4]">
      <span className="text-fg">{name}</span>
      <span className="flex items-baseline gap-3">
        <span aria-hidden="true" className="text-muted">
          {bar}
        </span>
        <span className="min-w-[8ch] text-right text-[0.75rem] text-muted">
          {level}
        </span>
      </span>
    </li>
  );
}
