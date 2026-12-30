# Content schema

All content lives in `src/data/portfolio.ts`. Schemas live in `src/data/schema.ts`.
Components receive parsed data and contain no personal copy.

```ts
import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max);
const https = z.url({ protocol: /^https$/ });

export const Hero = z.strictObject({
  handle: text(24),
  name: text(60),
  intro: text(280),
  about: text(6000),
  availability: z.strictObject({ open: z.boolean(), note: text(80) }),
});

export const TechnicalSkill = z.strictObject({
  name: text(32),
  level: z.enum(["learning", "working", "daily", "deep"]),
});

export const SoftSkill = z.strictObject({
  principle: text(120),
});

export const Project = z.strictObject({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  title: text(48),
  stack: z.array(text(24)).min(1).max(5),
  year: z.int().min(2000).max(2100),
  problem: text(600),
  solution: text(900),
  impact: text(400),
  liveUrl: https.optional(),
  repoUrl: https.optional(),
});

export const Contact = z.strictObject({
  email: z.email(),
  links: z.array(z.strictObject({ label: text(24), url: https })).max(5),
});

export const Portfolio = z.strictObject({
  hero: Hero,
  technicalSkills: z.array(TechnicalSkill).min(1).max(12),
  softSkills: z.array(SoftSkill).min(3).max(6),
  projects: z
    .array(Project)
    .min(1)
    .max(8)
    .refine((p) => new Set(p.map((x) => x.slug)).size === p.length, "Duplicate slug"),
  contact: Contact,
});

export type Portfolio = z.infer<typeof Portfolio>;
```

`portfolio.ts` ends with `export const portfolio = Portfolio.parse(data)`, so bad content
fails the build. Array order is display order, and INDEX is derived from it.

The visitor's form is a separate contract, `ContactMessage`, in `lib/contact-schema.ts`.
Its limits are in `SECURITY.md`.

`npm run check:content` warns on `TODO(owner)` locally and fails when `VERCEL_ENV=production`.

## Voice
First person, plain verbs, short sentences. No buzzwords. Impact claims must be true;
a qualitative result beats a made-up number. The email address is public by design.

## Owner inputs needed
- [ ] Name, handle, intro, about, availability
- [ ] 3 to 6 projects with problem, solution, impact, links
- [ ] Technical skills with honest levels, 3 to 6 principles
- [ ] Public email, social links, domain
