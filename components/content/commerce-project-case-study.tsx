import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/content/types";
import { getProjectArchitecture } from "@/data/architectures";
import {
  commerceCapabilities,
  commerceContracts,
  commerceDecisions,
  commerceDeepDive,
  commerceGroupCommit,
  commerceGuarantees,
  commerceProcessorSteps,
  commerceRuntimeAb,
  commerceScreenshots,
  commerceSource,
} from "@/data/real-time-commerce-platform";
import { MotionController } from "@/components/motion/motion-controller";
import { ArchitectureDiagram } from "./architecture-diagram";
import { MetricGrid } from "./metric-grid";
import { ProjectProof } from "./project-proof";
import { ProjectInShort, ProjectRelated } from "./project-related";
import { SectionIndex } from "./section-index";
import { TagList } from "./tag-list";

const sections = [
  ["principle", "The problem"],
  ["capabilities", "Product capabilities"],
  ["processor", "One event, once"],
  ["guarantees", "Delivery guarantees"],
  ["architecture", "Architecture"],
  ["contracts", "Failure path"],
  ["decisions", "Design decisions"],
  ["performance", "Performance"],
  ["showcase", "Product proof"],
  ["evidence", "Evidence"],
  ["stack", "Stack"],
  ["in-short", "In short"],
  ["related", "Related"],
  ["deep-dive", "Deep dive"],
] as const;

export function CommerceProjectCaseStudy({ project }: { project: Project }) {
  const architecture = getProjectArchitecture(project.id);
  return (
    <main className="campaign-case-study">
      <MotionController />
      <header className="project-detail-hero container">
        <Link className="back-link" href="/projects"><ArrowLeft aria-hidden="true" size={14} /> All projects</Link>
        <p className="modelops-hero-category">{project.category}</p>
        <h1>{project.title}</h1>
        <p className="project-detail-summary">{project.summary}</p>
        <div className="modelops-hero-actions">
          <a className="button button-primary" href={project.githubUrl} target="_blank" rel="noreferrer">View repository <ArrowUpRight aria-hidden="true" size={15} /></a>
          <a className="text-link" href="#performance">See the benchmarks</a>
        </div>
        <MetricGrid metrics={project.heroMetrics ?? []} />
      </header>

      <div className="container detail-layout modelops-detail-layout">
        <SectionIndex sections={sections} label="Case study" />
        <div className="detail-content">
          <section id="principle" className="detail-section modelops-principle-section" data-reveal>
            <h2>Kafka can deliver twice. A payment cannot apply twice.</h2>
            <p>A consumer that commits its offset after processing will sometimes see the same record again: after a rebalance, a crash or a slow commit. If processing that record again creates a second order, a second charge or a second fraud alert, the system is wrong, not just noisy.</p>
            <p>Real-Time Commerce Platform accepts at-least-once delivery and makes every effect apply once. Each event is validated, guarded by an idempotency lease and written in one PostgreSQL transaction together with its fraud decision and outbox row. Only then is its offset committed.</p>
            <p>Anything that cannot be applied lands in a dead-letter queue, where an operator can triage it and replay it. The whole stack starts with one <code>make demo-up</code>.</p>
          </section>

          <section id="capabilities" className="detail-section" data-reveal>
            <h2>A commerce backend you can watch work.</h2>
            <p>Start a scenario from the console, then follow its events through the processor, the fraud engine and the dead-letter loop.</p>
            <div className="campaign-capabilities">
              {commerceCapabilities.map((capability) => (
                <article key={capability.title} data-reveal>
                  <h3>{capability.title}</h3>
                  <div><p>{capability.description}</p><p className="campaign-benefit">{capability.benefit}</p></div>
                </article>
              ))}
            </div>
          </section>

          <section id="processor" className="detail-section" data-reveal>
            <h2>One event through the processor.</h2>
            <p>The Overview during a mixed-traffic run, refreshing every 5 seconds. Every number comes from Prometheus or PostgreSQL. Below it, what the Go processor does with each record.</p>
            <figure className="campaign-demo">
              <Image src="/projects/real-time-commerce-platform/overview-live.gif" alt="The console's Overview during a mixed-traffic run: throughput, p95 latency, consumer lag, fraud alerts, dead letters and outbox backlog updating live" width={1280} height={512} unoptimized />
            </figure>
            <ol className="campaign-workflow">
              {commerceProcessorSteps.map(([label, detail]) => <li key={label}><strong>{label}</strong> {detail}</li>)}
            </ol>
          </section>

          <section id="guarantees" className="detail-section" data-reveal>
            <h2>What the offset promises.</h2>
            <p>The offset is a delivery cursor, not proof that something happened once. These guarantees come from the order of the steps above.</p>
            <div className="campaign-performance" role="region" aria-label="Delivery guarantees and how they are kept" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Guarantee</th><th scope="col">How</th></tr></thead>
                <tbody>
                  {commerceGuarantees.map(([guarantee, how]) => <tr key={guarantee}><th scope="row">{guarantee}</th><td>{how}</td></tr>)}
                </tbody>
              </table>
            </div>
          </section>

          {architecture ? (
            <section id="architecture" className="detail-section" data-reveal>
              <h2>The processor never calls another service.</h2>
              <p>Everything it produces is either a row in its transaction or a Kafka record. PostgreSQL is the system of record, and Redis holds only coordination state that can be rebuilt. Docker Compose runs it all on one local network with a single KRaft broker.</p>
              <ArchitectureDiagram architecture={architecture} />
              <a className="text-link" href={commerceSource("docs/architecture/README.md")} target="_blank" rel="noreferrer">Read the architecture <ArrowUpRight aria-hidden="true" size={15} /></a>
            </section>
          ) : null}

          <section id="contracts" className="detail-section" data-reveal>
            <h2>Failures stay recoverable.</h2>
            <p>A dead letter moves from NEW to TRIAGED, DISCARDED or REPLAYED, and can be reopened. These rules keep that loop from losing or duplicating anything.</p>
            <div className="campaign-contracts">
              {commerceContracts.map((contract) => (
                <article key={contract.title} data-reveal>
                  <h3>{contract.title}</h3>
                  <p>{contract.description}</p>
                  <a className="text-link" href={commerceSource(contract.source)} target="_blank" rel="noreferrer">Read the design <ArrowUpRight aria-hidden="true" size={14} /></a>
                </article>
              ))}
            </div>
          </section>

          <section id="decisions" className="detail-section" data-reveal>
            <h2>Make duplicates harmless instead of impossible.</h2>
            <div className="campaign-decisions">
              {commerceDecisions.map((decision) => <article key={decision.title} data-reveal><h3>{decision.title}</h3><p>{decision.description}</p></article>)}
            </div>
            <a className="text-link" href={commerceSource("docs/architecture/design-decisions.md")} target="_blank" rel="noreferrer">Read the design decisions <ArrowUpRight aria-hidden="true" size={15} /></a>
          </section>

          <section id="performance" className="detail-section" data-reveal>
            <h2>Measured, not guessed.</h2>
            <p>The processor was ported from Python to Go and measured with the unchanged benchmark against both, from the same reset state: 3 workers, 3 partitions, 2 repeats per rate, 45 s of measured load. A repeat counts as sustainable when lag grows by at most 5 events a second.</p>
            <div className="campaign-performance" role="region" aria-label="Python and Go processor at the same request rates" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Requested</th><th scope="col">Runtime</th><th scope="col">Served, evt/s</th><th scope="col">End-to-end p95</th><th scope="col">Sustainable</th></tr></thead>
                <tbody>
                  {commerceRuntimeAb.map(([rate, runtime, served, p95, sustainable]) => <tr key={rate + runtime}><th scope="row">{rate}</th><td>{runtime}</td><td>{served}</td><td>{p95}</td><td>{sustainable}</td></tr>)}
                </tbody>
              </table>
            </div>
            <p className="detail-muted">Medians of two repeats. Every repeat in both runtimes processed exactly the events it injected, with zero errors. Peak processor CPU was 30–35% lower on Go at the same rate.</p>
            <p>Then the processor stopped paying for one <code>COMMIT</code> per event. It now commits the new events of each fetched batch, up to 50, in one transaction. Measured with 6 workers, runs interleaved because each run grows the database by about 1.8 GB:</p>
            <div className="campaign-performance" role="region" aria-label="One transaction per event against one per batch" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Transactions</th><th scope="col">Highest service rate</th><th scope="col">Mean of each run&apos;s best</th></tr></thead>
                <tbody>
                  {commerceGroupCommit.map(([mode, peak, mean]) => <tr key={mode}><th scope="row">{mode}</th><td>{peak}</td><td>{mean}</td></tr>)}
                </tbody>
              </table>
            </div>
            <p className="detail-muted">Every rate in this sweep was above the sustainable boundary, so these are saturated throughputs. The Docker VM&apos;s 8 CPUs are full here, so the next gain needs CPU, not code. Local measurements, not production SLAs.</p>
            <a className="text-link" href={commerceSource("docs/performance-report.md")} target="_blank" rel="noreferrer">Read the performance report <ArrowUpRight aria-hidden="true" size={15} /></a>
          </section>

          <section id="showcase" className="detail-section" data-reveal>
            <h2>The working console.</h2>
            <p>Every screen below is the running stack. Open any screenshot to see it full size.</p>
            <div className="campaign-screenshots">
              {commerceScreenshots.map((item) => (
                <figure key={item.file} data-reveal>
                  <a href={item.src} target="_blank" rel="noreferrer" aria-label={`Open full-size image: ${item.title}`}>
                    <Image src={item.src} alt={item.alt} width={item.width} height={item.height} sizes="(max-width: 820px) 100vw, 70vw" unoptimized={item.file.endsWith(".gif")} />
                  </a>
                  <figcaption><strong>{item.title}</strong><p>{item.description}</p></figcaption>
                </figure>
              ))}
            </div>
          </section>

          <section id="evidence" className="detail-section" data-reveal>
            <h2>Tested against real services.</h2>
            <p>CI runs four jobs on every push. The integration job starts Kafka, PostgreSQL and Redis and runs the tests against the Go processor container, failing if a marked test skips.</p>
            <div className="proof-grid">{project.proofPoints.map((proof) => <ProjectProof key={proof.label} proof={proof} />)}</div>
            <p className="detail-muted">Process crashes, a crash between the PostgreSQL commit and Redis completion, and rebalance recovery are designed for but not yet executed in CI.</p>
          </section>

          <section id="stack" className="detail-section" data-reveal>
            <h2>Run it locally.</h2>
            <TagList items={project.technologies} label="Real-Time Commerce Platform technology stack" />
            <p>One command builds and starts Kafka, PostgreSQL, Redis, the processor, the dead-letter sink, the outbox publisher, Prometheus, Grafana, the exporters, Kafka UI and the console. No configuration is needed.</p>
            <pre className="campaign-commands"><code>{"git clone https://github.com/negativexq/real-time-commerce-platform.git\ncd real-time-commerce-platform\nmake demo-up\nmake demo-run-mixed\n# Open http://localhost:3003"}</code></pre>
            <p className="detail-muted">Kafka runs as one broker without replication, which suits local development, not durability testing. The README lists what changes for production.</p>
          </section>

          <ProjectInShort project={project} />
          <ProjectRelated project={project} />
          <section id="deep-dive" className="detail-section" data-reveal>
            <h2>Follow the implementation.</h2>
            <div className="dbt-deep-dive">{commerceDeepDive.map(([label, path]) => <a key={path} href={commerceSource(path)} target="_blank" rel="noreferrer"><span>{label}</span><ArrowUpRight aria-hidden="true" size={15} /></a>)}</div>
          </section>
        </div>
      </div>
    </main>
  );
}
