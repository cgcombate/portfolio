import { Portfolio } from "./schema";

const data = {
  hero: {
    handle: "cgcombate",
    name: "Cedric Gian C. Combate",
    intro:
      "An average human aspiring to be something in this age of Ultron. I build things with AI, break them, fix them, and occasionally ship them. Aspiring AI Engineer — currently leveling up.",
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
      slug: "cyberguard-sme",
      title: "CyberGuard SME",
      stack: ["Python", "Flask", "pywebview", "PowerShell", "JavaScript"],
      year: 2026, // TODO(owner): confirm year
      problem:
        "Small and medium businesses running Windows need early ransomware detection, storage-efficient backups, alert-driven containment and clean point-in-time recovery without replacing their antivirus or EDR tooling.",
      solution:
        "A local-first Windows desktop companion built with Python (Flask, pywebview, watchdog, windows-toasts), JavaScript, HTML, CSS, and PowerShell, packaged with PyInstaller and Inno Setup. Complements tools like Microsoft Defender instead of replacing them.",
      impact:
        "Across reversible sandbox simulations, detected 92.9% of attack runs (130/140) with 0 harness errors; control runs showed 33.3% false alarms (20/60) in compressed bulk scenarios. Status: v1.0 demo.",
      repoUrl: "https://github.com/cgcombate/cyberguard",
    },
    {
      slug: "wastepal",
      title: "WastePal",
      stack: ["Flutter", "Kotlin", "Vision Transformer"],
      year: 2025, // TODO(owner): confirm year
      problem:
        "Waste segregation is hard to get right, and environmental issues are increasingly urgent.",
      solution:
        "A mobile app using a pre-trained Vision Transformer (ViT) to classify waste in real time as biodegradable, non-biodegradable, or recyclable, paired with educational tips, interactive quizzes, and a point-based reward system.",
      impact:
        "Evaluated with consistent performance and high user satisfaction for ease of use, accuracy, and engagement. Status: discontinued.",
    },
    {
      slug: "shopify-ecommerce",
      title: "Shopify e-commerce (locked)",
      stack: ["Shopify"],
      year: 2026, // TODO(owner): confirm year
      problem: "TODO(owner): upcoming/locked project details pending.",
      solution: "TODO(owner): upcoming/locked project details pending.",
      impact: "TODO(owner): upcoming/locked project details pending.",
    },
  ],
  contact: {
    email: "cedriccombate00@gmail.com",
    links: [
      { label: "GitHub", url: "https://github.com/cgcombate" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/cedric-combate/" },
    ],
  },
};

export const portfolio = Portfolio.parse(data);
