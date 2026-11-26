import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/content/types";
import { getProjectArchitecture } from "@/data/architectures";
import {
  modelOpsBenchmarks,
  modelOpsCapabilities,
  modelOpsChecks,
  modelOpsContracts,
  modelOpsDecisions,
  modelOpsDeepDive,
  modelOpsScreenshots,
  modelOpsSource,
  modelOpsWorkflowSteps,
} from "@/data/modelops-control-plane";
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
  ["workflow", "Rollout workflow"],
  ["checks", "How a check decides"],
  ["architecture", "Architecture"],
  ["contracts", "Runtime guarantees"],
  ["decisions", "Design decisions"],
  ["performance", "Benchmarks"],
  ["showcase", "Product proof"],
  ["evidence", "Evidence"],
  ["stack", "Stack"],
  ["in-short", "In short"],
  ["related", "Related"],
  ["deep-dive", "Deep dive"],
] as const;

export function ModelOpsProjectCaseStudy({ project }: { project: Project }) {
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
          <a className="text-link" href="#workflow">Watch a rollout</a>
        </div>
        <MetricGrid metrics={project.heroMetrics ?? []} />
      </header>

      <div className="container detail-layout modelops-detail-layout">
        <SectionIndex sections={sections} label="Case study" />
        <div className="detail-content">
          <section id="principle" className="detail-section modelops-principle-section" data-reveal>
            <h2>A model can be up and still be wrong.</h2>
            <p>A new model version starts, answers requests and passes its health check. None of that says whether its predictions are as good as the version it replaces, or whether it is slower on real traffic. Deploying it to everyone at once turns that question into an incident.</p>
            <p>ModelOps Control Plane makes a new version earn production traffic one step at a time. Each step is tested against the stable version on latency, errors, prediction quality and drift, with confidence intervals, so the decision rests on evidence instead of a dashboard glance.</p>
            <p>A worker promotes, rolls back or freezes the rollout for a human on its own, and explains every decision in plain English. It all runs with one <code>docker compose up</code> on a 16 GB laptop.</p>
          </section>

          <section id="capabilities" className="detail-section" data-reveal>
            <h2>Built for the person shipping the model.</h2>
            <p>Start a rollout from the dashboard or the API, then let the control loop do the watching.</p>
            <div className="campaign-capabilities">
              {modelOpsCapabilities.map((capability) => (
                <article key={capability.title} data-reveal>
                  <h3>{capability.title}</h3>
                  <div><p>{capability.description}</p><p className="campaign-benefit">{capability.benefit}</p></div>
                </article>
              ))}
            </div>
          </section>

          <section id="workflow" className="detail-section" data-reveal>
            <h2>From 10% to promoted.</h2>
            <p>The Gateway page during a live rollout: beam width is each version&apos;s share of traffic, speed is its request rate. Below it, the control loop that moves the split.</p>
            <figure className="campaign-demo">
              <Image src="/projects/modelops-control-plane/gateway-flow.gif" alt="Live requests flowing from clients through the gateway to the stable and canary versions, and the control loop that moves the split" width={1280} height={512} unoptimized />
            </figure>
            <ol className="campaign-workflow">
              {modelOpsWorkflowSteps.map(([label, detail]) => <li key={label}><strong>{label}</strong> {detail}</li>)}
            </ol>
          </section>

          <section id="checks" className="detail-section" data-reveal>
            <h2>Fail on the interval, not the estimate.</h2>
            <p>A check passes when its estimate is within the limit, fails when the whole interval is past it, and is inconclusive when the interval still reaches back across. The overall verdict is FAIL over INCONCLUSIVE over PASS.</p>
            <div className="campaign-performance" role="region" aria-label="Policy checks and their statistics" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Check</th><th scope="col">Measures</th><th scope="col">Statistics</th></tr></thead>
                <tbody>
                  {modelOpsChecks.map(([check, measures, stats]) => <tr key={check}><th scope="row">{check.includes("_") ? <code>{check}</code> : check}</th><td>{measures}</td><td>{stats}</td></tr>)}
                </tbody>
              </table>
            </div>
            <p className="detail-muted">Thresholds and the confidence level, 95% by default, are set per rollout. The level covers the whole rollout: the first look is held to 97.5%, later looks to more.</p>
          </section>

          {architecture ? (
            <section id="architecture" className="detail-section" data-reveal>
              <h2>The control plane never touches a model.</h2>
              <p>The gateway serves predictions and reports one metric per request. The control plane decides and pushes revisioned traffic splits back. The router only ever receives version-to-weight maps, so each side can be restarted, replaced or scaled without the other noticing.</p>
              <ArchitectureDiagram architecture={architecture} />
              <a className="text-link" href={modelOpsSource("docs/DESIGN_NOTES.md")} target="_blank" rel="noreferrer">Read the design notes <ArrowUpRight aria-hidden="true" size={15} /></a>
            </section>
          ) : null}

          <section id="contracts" className="detail-section" data-reveal>
            <h2>What the runtime guarantees.</h2>
            <p>These hold through restarts, failed pushes and late data, so the traffic split always matches the decision behind it.</p>
            <div className="campaign-contracts">
              {modelOpsContracts.map((contract) => (
                <article key={contract.title} data-reveal>
                  <h3>{contract.title}</h3>
                  <p>{contract.description}</p>
                  <a className="text-link" href={modelOpsSource(contract.source)} target="_blank" rel="noreferrer">Read the design <ArrowUpRight aria-hidden="true" size={14} /></a>
                </article>
              ))}
            </div>
          </section>

          <section id="decisions" className="detail-section" data-reveal>
            <h2>Make a false rollback unlikely.</h2>
            <div className="campaign-decisions">
              {modelOpsDecisions.map((decision) => <article key={decision.title} data-reveal><h3>{decision.title}</h3><p>{decision.description}</p></article>)}
            </div>
          </section>

          <section id="performance" className="detail-section" data-reveal>
            <h2>Every scenario ends as expected.</h2>
            <p>Each benchmark runs against the real stack with Locust at about 100 requests per second, under its own model name, with faults switched on at runtime and always reset afterwards.</p>
            <div className="campaign-performance" role="region" aria-label="Benchmark results" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Scenario</th><th scope="col">Fault</th><th scope="col">Outcome</th><th scope="col">Time to action</th></tr></thead>
                <tbody>
                  {modelOpsBenchmarks.map(([scenario, fault, outcome, time]) => <tr key={scenario}><th scope="row">{scenario}</th><td>{fault}</td><td>{outcome}</td><td>{time}</td></tr>)}
                </tbody>
              </table>
            </div>
            <p className="detail-muted">Time to action runs from the rollout starting to the worker&apos;s final decision, with the worker&apos;s production 15 s poll interval. The baseline served 29,871 requests with 0 errors at p95 97 ms.</p>
            <a className="text-link" href={modelOpsSource("docs/DESIGN_NOTES.md#benchmark-suite")} target="_blank" rel="noreferrer">Read the benchmark design <ArrowUpRight aria-hidden="true" size={15} /></a>
          </section>

          <section id="showcase" className="detail-section" data-reveal>
            <h2>The working product.</h2>
            <p>Every screen below is the running stack. Open any screenshot to see it full size.</p>
            <div className="campaign-screenshots">
              {modelOpsScreenshots.map((item) => (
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
            <h2>Tested on the real stack.</h2>
            <p>Every real bug in this project was found by running the actual stack, so CI boots it on every push and runs the real worker against it.</p>
            <div className="proof-grid">{project.proofPoints.map((proof) => <ProjectProof key={proof.label} proof={proof} />)}</div>
          </section>

          <section id="stack" className="detail-section" data-reveal>
            <h2>Run it locally.</h2>
            <TagList items={project.technologies} label="ModelOps Control Plane technology stack" />
            <p>One command trains the models and another starts the stack: the control plane, dashboard, gateway, five model services, the worker, a webhook sink, Prometheus, Grafana and Jaeger.</p>
            <pre className="campaign-commands"><code>{"git clone https://github.com/negativexq/modelops-control-plane.git\ncd modelops-control-plane\nmake prepare-models\nmake dev\nmake benchmark-latency-failure\n# Open http://localhost:3000"}</code></pre>
            <p className="detail-muted">Labels flow through the real API but come from a synthetic dataset. SQLite, one worker and one router keep it on a laptop; the README lists what changes for production.</p>
          </section>

          <ProjectInShort project={project} />
          <ProjectRelated project={project} />
          <section id="deep-dive" className="detail-section" data-reveal>
            <h2>Follow the implementation.</h2>
            <div className="dbt-deep-dive">{modelOpsDeepDive.map(([label, path]) => <a key={path} href={modelOpsSource(path)} target="_blank" rel="noreferrer"><span>{label}</span><ArrowUpRight aria-hidden="true" size={15} /></a>)}</div>
          </section>
        </div>
      </div>
    </main>
  );
}
