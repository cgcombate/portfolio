import type { Hero } from "@/data/schema";

interface IntroProps {
  hero: Hero;
}

/** Intro section showing owner name, two-sentence summary, and availability status. */
export function Intro({ hero }: IntroProps) {
  return (
    <section aria-labelledby="intro-heading" className="py-10">
      <h1
        id="intro-heading"
        className="m-0 max-w-[62ch] text-[1.125rem] font-semibold leading-[1.65] text-fg"
      >
        {hero.name}
      </h1>
      <p className="mt-2 max-w-[62ch] text-[0.9375rem] leading-[1.65] text-fg">
        {hero.intro}
      </p>
      <p className="mt-3 text-[0.8125rem] leading-[1.4] text-muted">
        status: {hero.availability.note}
      </p>
    </section>
  );
}
