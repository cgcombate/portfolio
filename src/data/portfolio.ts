import { Portfolio } from "./schema";

const data = {
  hero: {
    handle: "TODO(owner)",
    name: "TODO(owner)",
    intro: "TODO(owner): two sentences on what you build.",
    about: "TODO(owner): short paragraph about how you work.",
    availability: {
      open: true,
      note: "TODO(owner): available from <month>",
    },
  },
  technicalSkills: [
    { name: "TODO(owner) skill 1", level: "daily" as const },
    { name: "TODO(owner) skill 2", level: "working" as const },
    { name: "TODO(owner) skill 3", level: "learning" as const },
  ],
  softSkills: [
    { principle: "TODO(owner): engineering principle 1." },
    { principle: "TODO(owner): engineering principle 2." },
    { principle: "TODO(owner): engineering principle 3." },
  ],
  projects: [
    {
      slug: "project-one",
      title: "TODO(owner) Project one",
      stack: ["TODO(owner)"],
      year: 2026,
      problem: "TODO(owner): problem statement.",
      solution: "TODO(owner): solution summary.",
      impact: "TODO(owner): factual impact.",
    },
    {
      slug: "project-two",
      title: "TODO(owner) Project two",
      stack: ["TODO(owner)"],
      year: 2025,
      problem: "TODO(owner): problem statement.",
      solution: "TODO(owner): solution summary.",
      impact: "TODO(owner): factual impact.",
    },
    {
      slug: "project-three",
      title: "TODO(owner) Project three",
      stack: ["TODO(owner)"],
      year: 2024,
      problem: "TODO(owner): problem statement.",
      solution: "TODO(owner): solution summary.",
      impact: "TODO(owner): factual impact.",
    },
  ],
  contact: {
    email: "todo-owner@example.com", // TODO(owner)
    links: [
      { label: "GitHub", url: "https://example.com/todo-owner-github" }, // TODO(owner)
      { label: "LinkedIn", url: "https://example.com/todo-owner-linkedin" }, // TODO(owner)
    ],
  },
};

export const portfolio = Portfolio.parse(data);
