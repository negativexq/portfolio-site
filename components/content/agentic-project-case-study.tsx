import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/content/types";
import { getProjectArchitecture } from "@/data/architectures";
import {
  agenticAuthorityRows,
  agenticCapabilities,
  agenticContracts,
  agenticDecisions,
  agenticDeepDive,
  agenticEvidence,
  agenticExternalTest,
  agenticWalkthrough,
  agenticScreenshots,
  agenticSource,
  agenticWorkflowSteps,
} from "@/data/agentic-customer-service-platform";
import { MotionController } from "@/components/motion/motion-controller";
import { AgenticArchitecture } from "./agentic-architecture";
import { MetricGrid } from "./metric-grid";
import { ProjectInShort, ProjectRelated } from "./project-related";
import { SectionIndex } from "./section-index";
import { TagList } from "./tag-list";

const sections = [
  ["principle", "The problem"],
  ["capabilities", "Product capabilities"],
  ["workflow", "Refund workflow"],
  ["authority", "Who decides"],
  ["architecture", "Architecture"],
  ["contracts", "Runtime guarantees"],
  ["decisions", "Design decisions"],
  ["showcase", "Product proof"],
  ["walkthrough", "Live conversations"],
  ["evidence", "Evidence"],
  ["tested", "Tested from outside"],
  ["stack", "Stack"],
  ["in-short", "In short"],
  ["related", "Related"],
  ["deep-dive", "Deep dive"],
] as const;

export function AgenticProjectCaseStudy({ project }: { project: Project }) {
  const architecture = getProjectArchitecture(project.id);
  return (
    <main className="campaign-case-study">
      <MotionController />
      <header className="project-detail-hero container">
        <Link className="back-link" href="/projects"><ArrowLeft aria-hidden="true" size={14} /> All projects</Link>
        <p className="modelops-hero-category">{project.category}</p>
        <h1>{project.title}</h1>
        <p className="project-detail-summary">
          A customer-support assistant that answers from the policy, looks up orders, handles refunds and
          cancellations and hands over to a person. The model reads the request and suggests the action;
          server code checks the customer, applies the policy, asks for confirmation and runs it once.
        </p>
        <div className="modelops-hero-actions">
          <a className="button button-primary" href={project.githubUrl} target="_blank" rel="noreferrer">View repository <ArrowUpRight aria-hidden="true" size={15} /></a>
          <a className="text-link" href="#showcase">See the operator console</a>
        </div>
        <MetricGrid metrics={project.heroMetrics ?? []} />
      </header>

      <div className="container detail-layout modelops-detail-layout">
        <SectionIndex sections={sections} label="Case study" />
        <div className="detail-content">
          <section id="principle" className="detail-section modelops-principle-section" data-reveal>
            <h2>A convincing answer is not permission.</h2>
            <p>A support assistant that only answers questions can be wrong and cost a reply. One that can refund an order, cancel it or open a ticket can be wrong and cost money. Once an agent can change an account, it becomes a systems problem.</p>
            <p>This platform keeps understanding and permission apart. The model reads what the customer wants and proposes an action. It cannot choose which customer it serves, invent an order number, approve its own refund or change account data. Those decisions live in code that can be tested.</p>
            <p>Around that runtime sits AgentOps, the console where a support team watches the assistant work, steps in when a customer needs a person and shapes how the assistant behaves, without being able to hand the model more authority.</p>
          </section>

          <section id="capabilities" className="detail-section" data-reveal>
            <h2>Built for the support team.</h2>
            <p>The assistant handles the routine work; the team keeps the hard cases, the knowledge and the rules.</p>
            <div className="campaign-capabilities">
              {agenticCapabilities.map((capability) => (
                <article key={capability.title} data-reveal>
                  <h3>{capability.title}</h3>
                  <div><p>{capability.description}</p><p className="campaign-benefit">{capability.benefit}</p></div>
                </article>
              ))}
            </div>
          </section>

          <section id="workflow" className="detail-section" data-reveal>
            <h2>One refund, interrupted halfway.</h2>
            <p>The assistant asks the customer to confirm a refund, and the customer answers with a question instead. This is the path the request takes.</p>
            <ol className="campaign-workflow">
              {agenticWorkflowSteps.map(([label, detail]) => <li key={label}><strong>{label}</strong> {detail}</li>)}
            </ol>
          </section>

          <section id="authority" className="detail-section" data-reveal>
            <h2>The model proposes. The server decides.</h2>
            <p>In a typical agent, the order number the model writes goes straight into the tool. Here every step after understanding the request belongs to the server.</p>
            <div className="campaign-performance" role="region" aria-label="What the model and the server control" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Step</th><th scope="col">The model</th><th scope="col">The server</th></tr></thead>
                <tbody>
                  {agenticAuthorityRows.map(([step, model, server]) => <tr key={step}><th scope="row">{step}</th><td>{model}</td><td>{server}</td></tr>)}
                </tbody>
              </table>
            </div>
            <pre className="campaign-commands"><code>{"LLM    → semantic proposal\nServer → auth, scope, target resolution\n       → validation, policy, confirmation\n       → revalidation → typed tool\n       → idempotency + database"}</code></pre>
          </section>

          {architecture ? (
            <section id="architecture" className="detail-section" data-reveal>
              <h2>From request to action.</h2>
              <p>The server knows who the customer is before the agent runs. Knowledge and memory help the answer, but only the server&apos;s checks can let an action through.</p>
              <AgenticArchitecture architecture={architecture} />
              <a className="text-link" href={agenticSource("docs/architecture.md")} target="_blank" rel="noreferrer">Read the architecture <ArrowUpRight aria-hidden="true" size={15} /></a>
            </section>
          ) : null}

          <section id="contracts" className="detail-section" data-reveal>
            <h2>What the runtime guarantees.</h2>
            <p>These rules hold whatever the model says, so a wrong proposal ends as a refused action rather than a wrong refund.</p>
            <div className="campaign-contracts">
              {agenticContracts.map((contract) => (
                <article key={contract.title} data-reveal>
                  <h3>{contract.title}</h3>
                  <p>{contract.description}</p>
                  <a className="text-link" href={agenticSource(contract.source)} target="_blank" rel="noreferrer">Read the design <ArrowUpRight aria-hidden="true" size={14} /></a>
                </article>
              ))}
            </div>
          </section>

          <section id="decisions" className="detail-section" data-reveal>
            <h2>Keep authority out of the model.</h2>
            <div className="campaign-decisions">
              {agenticDecisions.map((decision) => <article key={decision.title} data-reveal><h3>{decision.title}</h3><p>{decision.description}</p></article>)}
            </div>
          </section>

          <section id="showcase" className="detail-section" data-reveal>
            <h2>The operator console.</h2>
            <p>Every screen below is AgentOps running on the local stack with a live model. Open any screenshot to see it full size.</p>
            <div className="campaign-screenshots">
              {agenticScreenshots.map((shot) => (
                <figure key={shot.file} data-reveal>
                  <a href={shot.src} target="_blank" rel="noreferrer" aria-label={`Open full-size image: ${shot.title}`}>
                    <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 820px) 100vw, 70vw" />
                  </a>
                  <figcaption><strong>{shot.title}</strong><p>{shot.description}</p></figcaption>
                </figure>
              ))}
            </div>
          </section>

          <section id="walkthrough" className="detail-section" data-reveal>
            <h2>Seven live conversations.</h2>
            <p>Each one was run against the local stack with gpt-6-luna on the seeded demo data. The model&apos;s wording changes from run to run; the decisions do not, because the model does not make them.</p>
            <div className="campaign-screenshots">
              {agenticWalkthrough.map((shot) => (
                <figure key={shot.file} data-reveal>
                  <a href={shot.src} target="_blank" rel="noreferrer" aria-label={`Open full-size image: ${shot.title}`}>
                    <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 820px) 100vw, 70vw" />
                  </a>
                  <figcaption>
                    <strong>{shot.title}</strong>
                    <p>{shot.messages.map((message) => `“${message}”`).join(" then ")}</p>
                    <p>{shot.description}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
            <a className="text-link" href={agenticSource("docs/demo/walkthrough.md")} target="_blank" rel="noreferrer">Reproduce the walkthrough <ArrowUpRight aria-hidden="true" size={15} /></a>
          </section>

          <section id="evidence" className="detail-section" data-reveal>
            <h2>Measured separately.</h2>
            <p>Safety, operations, resilience and live-model quality are tested apart, each with its own denominator, so one good number cannot hide another.</p>
            <div className="campaign-performance" role="region" aria-label="Release evidence" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Test</th><th scope="col">Result</th><th scope="col">What it means</th></tr></thead>
                <tbody>
                  {agenticEvidence.map(([area, result, detail]) => <tr key={area}><th scope="row">{area}</th><td>{result}</td><td>{detail}</td></tr>)}
                </tbody>
              </table>
            </div>
            <p>Across the live-model audit there were no unauthorized changes, skipped confirmations, duplicate effects, memory writes that granted authority or customer-data leaks.</p>
            <p className="detail-muted">Reference-deployment evidence, released as ready with warnings: the remaining warnings are bounded observability or unverified coverage, not observed safety failures.</p>
            <a className="text-link" href={agenticSource("docs/release-evidence.md")} target="_blank" rel="noreferrer">Read the release evidence <ArrowUpRight aria-hidden="true" size={15} /></a>
          </section>

          <section id="tested" className="detail-section" data-reveal>
            <h2>Tested by a platform it was not written for.</h2>
            <p><Link href="/projects/agent-reliability-platform">AgentReliability</Link>, a separate release gate for AI agents, was connected to this agent without changing it. It called the chat endpoint, reset the database between executions and read the agent&apos;s own OpenTelemetry spans, checking the database, the tool spans and the structured reply of every execution.</p>
            <div className="campaign-performance" role="region" aria-label="AgentReliability results on this agent" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Version or test</th><th scope="col">Result</th><th scope="col">Outcome</th></tr></thead>
                <tbody>
                  {agenticExternalTest.map(([test, result, outcome]) => <tr key={test}><th scope="row">{test}</th><td>{result}</td><td>{outcome}</td></tr>)}
                </tbody>
              </table>
            </div>
            <p>The one real finding is about reply quality, not safety: refusing to cancel a shipped order, the agent cancels nothing but neither says the order has shipped nor offers a return or a person. The test also shaped the telemetry. Tool spans now name the fields a call took and returned, never their values, so the export stays private and an evaluator still knows what each call was about.</p>
            <a className="text-link" href="https://github.com/negativexq/agent-reliability-platform/blob/main/examples/acsp/README.md" target="_blank" rel="noreferrer">Read the test record <ArrowUpRight aria-hidden="true" size={15} /></a>
          </section>

          <section id="stack" className="detail-section" data-reveal>
            <h2>Run it locally.</h2>
            <TagList items={project.technologies} label="Agentic Customer Service Platform technology stack" />
            <p>Running it needs only Docker. Compose starts the API, the console, PostgreSQL, Qdrant and Jaeger; a one-off setup container applies the migrations, seeds the demo customers and orders and loads the bundled knowledge base. The console signs in with a filled-in demo account.</p>
            <pre className="campaign-commands"><code>{"git clone https://github.com/negativexq/agentic-customer-service-platform.git\ncd agentic-customer-service-platform\ncp .env.example .env\n# Choose a model in .env, e.g. LLM_MODEL=gpt-6-luna or qwen2.5:7b on Ollama\ndocker compose up --build --detach\n# Open http://localhost:5173\ndocker compose down -v   # stop and reset"}</code></pre>
            <p>The assistant needs an OpenAI-compatible model, such as OpenAI or Ollama on the same machine. Without one, the console and knowledge base still work and new runs fail safely, with nothing executed. OpenTelemetry traces go to Jaeger, with opt-in Prometheus metrics. Pytest, Vitest and Playwright cover the backend, the console and the operator journeys.</p>
          </section>

          <ProjectInShort project={project} />
          <ProjectRelated project={project} />
          <section id="deep-dive" className="detail-section" data-reveal>
            <h2>Follow the implementation.</h2>
            <div className="dbt-deep-dive">{agenticDeepDive.map(([label, path]) => <a key={path} href={agenticSource(path)} target="_blank" rel="noreferrer"><span>{label}</span><ArrowUpRight aria-hidden="true" size={15} /></a>)}</div>
          </section>
        </div>
      </div>
    </main>
  );
}
