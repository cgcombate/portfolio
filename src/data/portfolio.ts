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
    
    The COVID-19 pandemic passed by, I reached the actual College education level. I was shocked on how professors of universities work. The cycle is basically introduction > activity > then you're now on your own. This bit, culture-shocked the bazingas out of me. I wasn't able to grasp most of the lessons (if there were any at least lol). I don't blame the professors, but maybe the educational system. They trynna bombard the students with bunch of meaningless tasks and activities that doesn't even contribute to their learning or at least their possibility of landing a job after this hellhole (sorry for the language). 
    
    Then we reached the timeline where we are now approaching graduation. The only thing left is the OJT and the Capstone project. OJT went as a bliss, we're able to have the pleasure to join one of the prestige IT government in our province. Although to be honest, I'm not really satisfied with the product or system we made for the said government. It was a bit lackluster in every aspect, and I hated how the adviser tasked to check our system was neglecting us as well — or at least the technical aspect of it. However, I don't really blame them, I blame the educational system for mixing OJT and Capstone on the same semester, which eventually led to time constraints on both requirements. 
    
    As stated, we lacked the time to excel in both major requirements. My team wasn't able to create our desired app or rather we rushed through it just to have something to show during the final defense. The training was tedious considering that my machine was not really that capable of creating a complex Computer Vision ML model, and my team doesn't have the means to be able to train the model indefinitely even though their machine was much capable. I didn't bother letting them train since it would just result to data inconsistency for training on different machines back and forth. This resulted to the final system to be incomplete. Although we're not satisfied with the result, we know that we busted our butts for that and we should be proud. Mind you, the system was built on stack that we barely know anything about, it was a bit our fault for not doing a comprehensive research on our plan before the start of the semester. 
    
    With what resulted to us being forked by the panelist, by this one, singular, absurd, unfair, inhumane panelist. Asking, no, not really, but accusing us of plagiarism for using an existing model instead of creating one from scratch (imagine not reading our paper, it was basically stated there multiple times that we'll be using an existing model and modify it or rather improve that model based on our tailored requirements). So you already know what happened, we are able to succeed with "Defended with minor revisions". 
    
    Fast forward — we're now taking a ladderized program to finish our studies (again). As the rise of AI agents keeps on going, a noob, average aspiring developer like me has to adapt. Implementing AI in every aspect of every project I make. Tbh, I feel like learning code from scratch again is a bit useless right now. I might just relearn the fundamentals and just proceed on learning by doing which is creating projects that I rarely do. I wanna learn AI not just prompting, but how to create one, how does an AI think, what data do they use, how is one trained, how does one have restrictions, things like that makes me go insane, at the same time, determined to learn and learn and learn. It's either AI engineer or Cybersecurity, at the moment AI has the tendency to be unrealiable in terms of security, especially in the hands of a novice. 
    
    So, that's basically it. I apologize for taking a bit of a slice of your day just to read this. I really hope you were able to learn something about me. I'm not that smart, not that hardworking as well, but I try to be consistent, little by little every day. Ngl, I'm kinda running out of time to learn and prove myself for me to get a decent life outside our home. But, we'll try to do our best, and if you feel like this is your situation as well, needn't to worry, it gets better, or maybe it doesn't get better, you just get stronger and tougher. Be grateful you still get the chance to prove yourself today.
            `,
    availability: {
      open: true,
      note: "Reach out for inquiries (I'm begging you pls, I need funds)",
    },
  },
  technicalSkills: [
    { name: "Typescript", level: "daily" as const },
    { name: "App Development", level: "working" as const },
    { name: "AI Engineering", level: "learning" as const },
  ],
  softSkills: [
    { principle: "Consistency beats hardwork." },
    { principle: "Adapt like no one else does." },
    { principle: "Hang on for dear life." },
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
