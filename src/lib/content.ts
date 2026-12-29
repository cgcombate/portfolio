export function isTodo(value: string): boolean {
  return value.includes("TODO(owner)");
}

export function visibleText(value: string): string | null {
  return isTodo(value) ? null : value;
}

export function visibleItems<T>(items: T[], pick: (item: T) => string): T[] {
  return items.filter((item) => !isTodo(pick(item)));
}

export function isProjectVisible(project: {
  title: string;
  problem: string;
  solution: string;
  impact: string;
}): boolean {
  return ![project.title, project.problem, project.solution, project.impact].some(
    isTodo,
  );
}

