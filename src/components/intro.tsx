import type { Hero } from "@/data/schema";
import { isTodo } from "@/lib/content";

interface IntroProps {
  hero: Hero;
}

/** Intro section showing owner name, two-sentence summary, and availability status. */
export function Intro({ hero }: IntroProps) {
  const note = isTodo(hero.availability.note) ? null : hero.availability.note;
  return (
    <section aria-labelledby="intro-heading" className="py-6">
      <h1
        id="intro-heading"
        className="m-0 max-w-[62ch] text-[0.9375rem] font-semibold leading-[1.65] text-fg"
      >
        {hero.name}
      </h1>
      <p className="mt-2 max-w-[62ch] text-[0.8125rem] leading-[1.65] text-fg">
        {hero.intro}
      </p>
      {note ? (
        <p className="mt-2.5 text-[0.75rem] leading-[1.4] text-muted">
          status: {note}
        </p>
      ) : null}
    </section>
  );
}
