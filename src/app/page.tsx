import { ContactForm } from "@/components/contact-form";
import { Intro } from "@/components/intro";
import { ProjectIndex } from "@/components/project-index";
import { portfolio } from "@/data/portfolio";
import { isProjectVisible } from "@/lib/content";

const visibleProjects = portfolio.projects.filter(isProjectVisible);

export default function HomePage() {
  return (
    <main id="main" tabIndex={-1} className="site-container">
      <Intro hero={portfolio.hero} />
      <ProjectIndex projects={visibleProjects} />
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="scroll-mt-20 border-t border-rule pt-8 pb-10"
      >
        <h2
          id="contact-heading"
          className="m-0 text-[0.75rem] font-normal text-muted"
        >
          contact
        </h2>
        <ContactForm email={portfolio.contact.email} />
      </section>
    </main>
  );
}
