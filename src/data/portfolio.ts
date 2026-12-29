import { Portfolio } from "./schema";

const data = {
  hero: {
    handle: "cgcombate",
    name: "Cedric Gian C. Combate",
    intro:
      "An average human aspiring to be something in this age of Ultron. I build things with AI, break them, fix them, and occasionally ship them. Aspiring AI Engineer — currently leveling up.",
    about: `Yo! Let me have a little bit of your time for me to properly tell you my story. It all started when I was in 6th grade. There was this one game that I really got addicted to — namely, Graal Online Era.
    
    In this game you're basically a nobody — trying to be something at two existing paths, which is "cop" and "gangster". This game is a free-to-play 2D pixel-art open-world MMORPG set in a modern gangster-themed city, where players join gangs, fight in real-time PvP, grind jobs, and customize their avatars and houses on a shared server. 
    
    This game really shaped who I am today, especially how I interact with other people. I was also able to enhance my English grammar and things like that because of the international server the game has. I played 'til I fell asleep on the couch and in bed. 
    
    But enough with that, what I'm saying is, ever since I was a kid, video games have always been a part of me. During those years, they made me curious about tech. However, since resources and tech were scarce back then, at least for me — it has always been a struggle. 
    
    Fast forward to Senior High School which is technically First Year College but isn't. I chose STEM - ICT strand — hoping to get advanced knowledge on that path. Unfortunately, it was just a hoax, that ICT tag was only used for our early Capstone project (where two top students basically carried me). 
    
    The COVID-19 pandemic passed by, I reached the actual College education level. I was shocked on how professors of universities work. The cycle is basically introduction > activity > then you're now on your own. This bit, culture-shocked the bazingas out of me. I wasn't able to grasp most of the lessons (if there were any at least lol). I don't blame the professors, but maybe the educational system. They trynna bombard the students with bunch of meaningless tasks and activities that doesn't even contribute to their learning or at least their possibility of landing a job after this hellhole (sorry for the language).     `,
    availability: {
      open: true,
      note: "Reach out for inquiries (I'm begging you pls)",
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
      year: 2026, // confirmed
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
      year: 2025, // confirmed
      problem:
        "Waste segregation is hard to get right, and environmental issues are increasingly urgent.",
      solution:
        "A mobile app using a pre-trained Vision Transformer (ViT) to classify waste in real time as biodegradable, non-biodegradable, or recyclable, paired with educational tips, interactive quizzes, and a point-based reward system.",
      impact:
        "Evaluated with consistent performance and high user satisfaction for ease of use, accuracy, and engagement. Status: discontinued.",
    },
    {
      slug: "rizal-portfolio",
      title: "Rizal — Portfolio as a Manuscript",
      stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Framer Motion"],
      year: 2026,
      problem:
        "The Life, Works, and Writings of José Rizal course needed a portfolio that felt like a living manuscript, not a generic class site.",
      solution:
        "Built a React + TypeScript + Vite site styled as a paper-and-ink editorial manuscript, with an interactive dealt-card project deck, 3D cursor-following Rizal bust, pen-written signature animation, and keyboard/reduced-motion-friendly interactions.",
      impact:
        "Delivered an accessible, published course portfolio with live project previews and a distinct manuscript identity.",
      liveUrl: "https://ceddev-rzl.vercel.app/",
      repoUrl: "https://github.com/cgcombate/rizal-portfolio2.git",
    },
    {
      slug: "shopify-ecommerce",
      title: "Shopify e-commerce (locked)",
      stack: ["Shopify"],
      year: 2027, // confirmed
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
