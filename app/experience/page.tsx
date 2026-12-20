import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ExperienceStory } from "@/components/content/experience-story";
import { JsonLd } from "@/components/content/json-ld";
import { MachineReadableLink } from "@/components/content/machine-readable-link";
import { MetricGrid } from "@/components/content/metric-grid";
import { experiences } from "@/data/experience";
import { metrics } from "@/data/metrics";
import { profile } from "@/data/profile";
import { personId } from "@/lib/seo/person";

export const metadata: Metadata = {
  title: "Experience",
  description: "Three years as AI & MLOps Engineer at Fibabanka: 10 production ML models, 5 production LLM workflows and private LLM serving on the bank's own GPUs.",
  alternates: { canonical: "/experience" },
};

export default function ExperiencePage() {
  const experience = experiences[0];
  // Occupation only: the role ended in Mar 2026, so a present-tense
  // `worksFor` would assert an employer relationship that no longer holds.
  const occupationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId(profile),
    name: profile.name,
    url: profile.links.website,
    jobTitle: profile.title,
    hasOccupation: {
      "@type": "Occupation",
      name: experience.role,
      occupationLocation: { "@type": "Place", name: experience.location },
      skills: experience.impacts.flatMap((impact) => impact.topics),
    },
  };

  return (
    <main>
      <JsonLd data={occupationJsonLd} />
      <header className="page-hero container experience-hero">
        <div className="experience-title-row">
          <div>
            <h1>{experience.role}</h1>
            <p>{experience.summary}</p>
          </div>
          <dl>
            <div><dt>Company</dt><dd>{experience.company}</dd></div>
            <div><dt>Team</dt><dd>{experience.team}</dd></div>
            <div><dt>Period</dt><dd>{experience.period}</dd></div>
            <div><dt>Location</dt><dd>{experience.location}</dd></div>
          </dl>
        </div>
        <div className="section-link-row">
          <MachineReadableLink href="/experience.md" />
          <Link className="section-link" href="/resume">
            View full resume <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>
      </header>

      <section className="section-shell metric-section" aria-label="Career experience metrics">
        <div className="container"><MetricGrid metrics={metrics} /></div>
      </section>

      <section className="section-shell" aria-labelledby="impact-stories">
        <div className="container">
          <header className="editorial-heading">
            <h2 id="impact-stories">ML, Generative AI and the infrastructure under both.</h2>
            <p>Each piece of work names the problem, what changed and the result, grouped by the side of the role it belongs to.</p>
          </header>
          <div className="experience-story-grid">
            {experience.impacts.map((impact) => (
              <ExperienceStory key={impact.id} impact={impact} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell section-tinted">
        <div className="container separation-block">
          <h2>Professional work shaped the engineering problems explored in public projects.</h2>
          <p>The portfolio projects are independent public engineering work. They are not Fibabanka source code or representations of internal systems.</p>
        </div>
      </section>
    </main>
  );
}
