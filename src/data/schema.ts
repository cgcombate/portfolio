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
    .refine(
      (p) => new Set(p.map((x) => x.slug)).size === p.length,
      "Duplicate slug",
    ),
  contact: Contact,
});

export type Hero = z.infer<typeof Hero>;
export type TechnicalSkill = z.infer<typeof TechnicalSkill>;
export type SoftSkill = z.infer<typeof SoftSkill>;
export type Project = z.infer<typeof Project>;
export type Contact = z.infer<typeof Contact>;
export type Portfolio = z.infer<typeof Portfolio>;
