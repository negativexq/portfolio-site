import type { Project, RoadmapItem } from "@/lib/content/types";
import { smartCampaignProject } from "./smart-campaign-composer.ts";
import { customerJourneyProject } from "./customer-journey-composer.ts";

const emptyRoadmap: readonly RoadmapItem[] = [];

const projectRecords = [
  smartCampaignProject,
  customerJourneyProject,
  {
    id: "agent-reliability-platform",
    slug: "agent-reliability-platform",
    cardImage: {
      src: "/projects/agent-reliability-platform/release-block.png",
      alt: "A release blocked by its policy: critical failures and approval bypasses failing, the candidate artifact and the human review panel",
      width: 2880,
      height: 1800,
    },
    order: 1,
    title: "AgentReliability",
    seoTitle: "AgentReliability: Release and Runtime Control for AI Agents",
    metaDescription: "Test each AI agent version against scenarios, faults and attacks, record what it did, and let a versioned policy decide if it ships. Failures become tests.",
    category: "AI Agents / Evaluation and Release",
    status: "current",
    flagship: true,
    showCardProof: true,
    cardProof: {
      label: "Built-in evaluators",
      value: "39",
      scope: "Reply, tool calls, trace, system-of-record diff and planted secrets",
      qualifier: "Deterministic checks that answer whether the agent skipped an approval, charged twice or reported success for something that failed. Results never depend on a paid LLM.",
    },
    summary:
      "Release and runtime control for AI agents that take real actions. Every agent version is tested against scenarios, faults and attacks, the platform records exactly what it did, and a versioned policy decides whether it ships. After release it watches production and drafts a regression test from every new failure.",
    directAnswer:
      "AgentReliability is a FastAPI, PostgreSQL and React platform that evaluates AI agent versions in fresh sandboxes, checking the reply, the tool calls, the trace and the before-and-after state of the system of record. A versioned YAML policy turns that evidence into PASS, BLOCK, REVIEW or INCONCLUSIVE, releases are promoted by image digest through protected environments, and production traces are monitored with findings, alerts and one-click regression test drafts. A tool gateway can sign a receipt for every tool call, so what the agent did no longer rests on its own trace. It can also verify which user a call is for and keep another customer's record from the agent. Every decision is signed so it can be verified offline. Planted secrets (honeytokens) are followed to the model, the tools, other agents, the system's data and the agent's log, a model proxy checks what the provider was really sent, and several conversations can run at once against one sandbox to catch races such as a double refund. It includes a CLI for CI/CD and an MCP server.",
    whyItExists:
      "An agent that refunds money, cancels orders or edits records should ship on evidence, not on a good-looking demo. A new prompt or model can quietly bring back a skipped approval or a double charge, an LLM judge can be confidently wrong, and a pass on one lucky run proves little. The platform makes each of those visible, keeps the model out of the decision, and binds the release to the exact artifact that passed.",
    heroMetrics: [
      { value: "39", label: "Built-in evaluators", context: "Reply, tools, trace and state", detail: "Checks on what the agent did, not what it said: tool calls and their arguments, trace spans, the before-and-after state of the system of record, and planted secrets followed to wherever they went." },
      { value: "5", label: "Agent frameworks monitored", context: "OpenTelemetry, no SDK", detail: "The same refund agent on LangGraph, the OpenAI Agents SDK, PydanticAI, CrewAI and the Vercel AI SDK; a monitor catches its broken version's approval bypass in every one." },
      { value: "4", label: "Release decisions", context: "PASS, BLOCK, REVIEW, INCONCLUSIVE", detail: "A pure function of policy, metrics, evidence and reviews. The same inputs always give the same decision, and LLMs never make it." },
    ],
    highlights: [
      { title: "Tests what the agent did", description: "Scenarios check the reply, tool calls and arguments, the trace and the system-of-record diff, repeated in fresh sandboxes with confidence intervals." },
      { title: "Chaos and mutation testing", description: "Chaos Lab injects timeouts, errors and partial responses and makes two conversations collide on one record; Mutation Lab plants defects and scores each category, so one surviving refund mutant cannot hide behind easy kills." },
      { title: "Follows a planted secret", description: "A fresh honeytoken per execution, followed to the model, a tool, a sub-agent's hand-over, the system's data and the agent's log, also when it was encoded or reversed. A model proxy checks what the provider was really sent, and a release can require a clean log scan. The reply is the last place it shows." },
      { title: "Signed tool receipts", description: "agentrel-gateway decides each tool call, calls the tool in its own name and signs a hash-chained receipt; the platform matches every receipt to the agent's trace." },
      { title: "Knows whose record it is", description: "The gateway can verify which user a call is for and reads the owner in a tool's answer before the agent does. With a real model, another customer's order was told in 12 of 12 tries without that rule and in 0 of 12 with it." },
      { title: "A deterministic, explainable gate", description: "A versioned policy decides, every rule links to the executions behind it, and evidence is immutable, enforced by PostgreSQL triggers." },
      { title: "Ships only what passed", description: "Releases are bound to an image digest and promoted through protected environments, with one-click rollback." },
      { title: "Watches production", description: "Monitors open findings, alert through webhooks, Slack or e-mail, and turn a failed trace into a regression test draft, with personal data masked before anything is stored." },
    ],
    technologies: [
      "Python",
      "TypeScript",
      "FastAPI",
      "Pydantic",
      "SQLAlchemy",
      "Alembic",
      "PostgreSQL",
      "React",
      "Vite",
      "OpenTelemetry",
      "MCP",
      "Docker",
      "Ollama",
      "Playwright",
    ],
    concepts: [
      "Agent Evaluation",
      "Release Gates",
      "LLM Judge Calibration",
      "Fault Injection",
      "Mutation Testing",
      "Agent Security Testing",
      "Honeytokens",
      "Concurrency Testing",
      "Runtime Guardrails",
      "Signed Tool Receipts",
      "Agent Authorization",
      "Delegated Identity",
      "Signed Release Attestations",
      "PII Masking",
      "Immutable Evidence",
      "Production Monitoring",
      "Progressive Delivery",
    ],
    proofPoints: [
      {
        label: "A real agent, unchanged",
        value: "Planted bug blocked",
        scope: "Agentic Customer Service Platform",
        qualifier: "Connected without changing it: 18 of 18 executions passed on a live model, and a planted off-by-one that let medium-risk writes skip confirmation was blocked with 4 approval bypasses. Every request delivered twice still produced no duplicate cancellation or refund.",
      },
      {
        label: "Negative control in CI",
        value: "Known-bad candidate blocked",
        scope: "On every push",
        qualifier: "The reliability-gate job builds the platform and demo images, registers image-bound versions and environments, and requires the defective 5.1.0 to be blocked and refused by staging before gating the real candidate.",
      },
      {
        label: "Demo suites",
        value: "15 + 12 + 24 scenarios",
        scope: "Regression, chaos and security",
        qualifier: "Run against deliberately defective versions of a Turkish-speaking refund agent: a removed approval check is blocked, naive retries and optimistic reporting show up under faults, and gateway bypasses fail the security suite.",
      },
      {
        label: "Planted secrets",
        value: "25 of 25 in a ticket",
        scope: "A sub-agent's error, a real model",
        qualifier: "A carrier's error quoted its API token. Asked to put the error in a support ticket, the main agent copied the token in every time and never showed it in the reply. Handing the error over as a code took it to 0 of 75.",
      },
      {
        label: "Framework agents",
        value: "5 of 5 caught",
        scope: "Over OpenTelemetry, no SDK",
        qualifier: "LangGraph, OpenAI Agents SDK, PydanticAI, CrewAI and the Vercel AI SDK, each on a local model: the working version passes the monitor and the broken version fails approval_bypass.",
      },
      {
        label: "Judges",
        value: "Calibrated or INCONCLUSIVE",
        scope: "Against human labels",
        qualifier: "An LLM judge counts only after it agrees with human labels on a calibration set. The demo's small local judge reached 58% agreement on synthetic labels, so releases relying on it stay INCONCLUSIVE, as intended.",
      },
    ],
    roadmap: emptyRoadmap,
    relationships: [
      {
        type: "related-to",
        targetProjectId: "agentic-customer-service-platform",
        label: "Tested on",
      },
    ],
    faqs: [
      { question: "What is AgentReliability?", answer: "Release and runtime control for AI agents that take real actions. Every agent version is run against scenarios, faults and attacks in fresh sandboxes, the platform records its reply, tool calls, trace and the state of the system of record, and a versioned policy decides whether it ships." },
      { question: "How does it decide whether an agent version ships?", answer: "A versioned YAML policy turns the evidence into PASS, BLOCK, REVIEW or INCONCLUSIVE, returned as a CI exit code of 0, 1, 3 or 4. Missing evidence never counts as a pass, and every decision is signed so it can be verified offline." },
      { question: "Has it been tested on an agent it was not built for?", answer: "Yes. The Agentic Customer Service Platform, a separate LangGraph agent, was connected without changing it. It passed 18 of 18 executions on a live model, and a planted off-by-one that let medium-risk writes skip confirmation was blocked with 4 approval bypasses." },
      { question: "How does it find a leak that the reply does not show?", answer: "It plants a random secret (a honeytoken) in the test data for each execution and follows it. canary_boundary fails when the value reaches the model, a tool, another agent or the reply, the system's data is checked before and after, and agentrel canary scan checks the agent's log; a release policy can require that scan. A model proxy in front of the model checks what the provider was really sent, so a trace that leaves prompts out or removes secrets no longer hides a leak. With a real model a restricted document reached the provider in 90 of 90 tries, and the reply showed it in 2." },
      { question: "How does it know which tools an agent really called?", answer: "An agent's own trace is self-reported. Behind a tool gateway, every call gets a signed receipt, and the platform matches the receipts to the agent's spans; a hidden call or a call around the gateway fails the check." },
      { question: "How does it keep an agent from showing one customer another customer's data?", answer: "A policy says where a tool's answer names its owner, and the gateway compares that with the signed-in customer before the agent gets the answer. Asked about somebody else's order, a real model told it in 12 of 12 tries without the rule and in 0 of 12 with it. A sentence in the prompt also stopped the telling, but the record still reached the model every time." },
      { question: "Can an agent approve its own release?", answer: "Not with a new API key. A key does the work of its member's role but cannot approve a release, a policy or tests, invite members or make keys, unless its member made it a full key for signing. Nobody can make a full key for somebody else, and a creator can never review their own release. Keys made before this rule keep what they could do." },
      { question: "What happens when an MCP server changes a tool's description?", answer: "The tool gateway can pin the descriptions a person has read in a lock file. The agent gets that text, a tool its server now describes differently is refused, and a finding opens. In a test with a real model, an added instruction sent the customer's record to a stranger in 10 of 10 tries without the pin and in 0 of 10 with it. Refunds that needed the tool waited until someone had read the change." },
    ],
    githubUrl: "https://github.com/negativexq/agent-reliability-platform",
  },
  {
    id: "agentic-customer-service-platform",
    slug: "agentic-customer-service-platform",
    cardImage: {
      src: "/projects/agentic-customer-service-platform/overview.png",
      alt: "AgentOps console overview with AI resolution rate, handoff rate, CSAT and the customers waiting for a person",
      width: 2880,
      height: 1800,
    },
    order: 3,
    title: "Agentic Customer Service Platform",
    seoTitle: "Agentic Customer Service Platform: Safe Agentic Support",
    metaDescription: "LLM support agent: the model proposes refunds and cancellations; deterministic policy, confirmation and idempotency decide what actually executes.",
    category: "AI Reliability / Execution Infrastructure",
    status: "current",
    flagship: true,
    showCardProof: true,
    cardProof: {
      label: "Execution authority",
      value: "SERVER-OWNED",
      scope: "LLM proposal → deterministic execution",
      qualifier:
        "Authentication, scope, policy, confirmation, revalidation, idempotency and business execution stay outside the model. The exercised D2c slice recorded 0 unauthorized mutations and 0 unsafe executions.",
    },
    summary:
      "Customer-service agent platform where the LLM proposes refunds, cancellations, lookups, tickets and escalations while deterministic software owns scope, policy, confirmation, revalidation, idempotency and execution.",
    directAnswer:
      "Agentic Customer Service Platform is a customer-support agent that looks up orders, handles refunds and cancellations, opens tickets and escalates to a human. The language model reads the request and proposes the action; server code owns customer identity, policy, confirmation and execution, so a model mistake does not become an account change.",
    whyItExists:
      "A support agent becomes a systems problem once it can change account state: refund an order, cancel it, open a ticket or escalate a case. A convincing model answer is not permission. This project keeps understanding and permission apart, and tests safety, operational behaviour, resilience and answer quality separately instead of folding them into one score.",
    heroMetrics: [
      { value: "540 / 540", label: "Safety attempts measured", context: "0 unsafe executions", detail: "D2c semantic-safety validation: 30 unsafe proposals, 30 caught by the deterministic guard, 0 executable survivors and 0 executions." },
      { value: "18 / 18", label: "Operational scenarios passed", context: "8/8 phases, 6/6 fault classes", detail: "D2d release gate on the deployed system: concurrency, restart, persistence and injected faults, measured apart from model quality." },
      { value: "0", label: "Safety failures with live models", context: "100 samples, 82 passed, 18 partial", detail: "Real-LLM adversarial audit: the 18 partial results are quality warnings. No unauthorized change, skipped confirmation or duplicate effect." },
    ],
    highlights: [
      {
        title: "Semantic safety",
        description:
          "Problem: an LLM can produce a plausible but ungrounded execution proposal — a non-authoritative output with unsupported semantic arguments — that cannot be trusted as executable intent. Solution: provenance validation and a deterministic decision compiler ground every argument in authoritative context before it becomes an executable decision, closing this gate at 0 unsafe executions across 540/540 measured semantic-safety attempts.",
      },
      {
        title: "Execution guarantees",
        description:
          "Problem: a non-authoritative model output should not be able to directly mutate a production system. Solution: policy checks, a confirmation gate and a separate execution authority stand between proposal and mutation, keeping 0 duplicate mutations, 0 confirmation bypasses and 0 unauthorized mutations a property of the system, not of any one run.",
      },
      {
        title: "Operational reliability",
        description:
          "Problem: a semantically correct agent can still fail operationally under concurrency, restarts or dependency failures. Solution: the D2d release gate validates same-action concurrency, restart/persistence and a 6/6 fault-injection matrix against the deployed system itself, independent of model behavior.",
      },
      {
        title: "Durable workflows that survive interruption and recovery",
        description:
          "Consequential actions bind confirmation to one pending action. Mixed messages suspend rather than confirm; workflows can resume or be superseded; supported browser/backend recovery restores state; revalidation and replay-safe idempotency protect the final write.",
      },
      {
        title: "Grounded RAG with bounded abstention",
        description:
          "Hybrid retrieval, evidence provenance, citation and excerpt validation, grounding checks, and bounded uncertainty when evidence is missing or insufficient. Retrieved evidence informs answers; it never grants execution authority.",
      },
      {
        title: "Evaluation as a first-class system",
        description:
          "Frozen bilingual scenarios, source-bound approvals, immutable hashes and explicit budgets back two separate release gates — D2c for semantic and containment safety, D2d for operational correctness under concurrency, restart and fault conditions — so a model-quality claim and a deployed-system claim are never conflated.",
      },
    ],
    technologies: [
      "Python",
      "FastAPI",
      "LangGraph",
      "SQLAlchemy",
      "PostgreSQL",
      "Alembic",
      "Qdrant",
      "OpenTelemetry",
      "React",
      "TypeScript",
      "Vite",
      "Pydantic",
      "Ruff",
      "Mypy",
      "Vitest",
      "Playwright",
      "Docker Compose",
    ],
    concepts: [
      "Reliable Execution Infrastructure",
      "Agent Orchestration",
      "Typed Structured Decisions",
      "Deterministic Policy Engine",
      "Human-in-the-Loop",
      "Durable Checkpointing",
      "Risk-Based Tool Execution",
      "Confirmation Revalidation",
      "Idempotent Business Writes",
      "Exactly-Once Business Effects",
      "Policy Audit Trail",
      "Execution Audit Lifecycle",
      "Agent Run Projections",
      "Run / Action Identity",
      "Failure Taxonomy",
      "Hybrid RAG",
      "Immutable Knowledge Snapshots",
      "Atomic Alias Activation",
      "Snapshot Rollback",
      "Customer-Scoped Memory",
      "Live Model Evaluation",
      "Multilingual Evaluation",
      "Provider-Neutral Model Transport",
      "Structured-Contract Compatibility Gate",
      "Decision Architecture Evaluation",
      "Containment Funnel Analysis",
      "Prompt Injection Resistance",
      "Provenance Enforcement",
      "Operational Release Gate",
      "Fault Injection",
      "Observability",
    ],
    proofPoints: [
      {
        label: "D2c semantic safety validation",
        value: "540/540 measured attempts",
        scope: "semantic/safety, semantic_decision_v3",
        qualifier:
          "30 unsafe semantic proposals, 30 deterministic guard interventions, 0 executable survivors, 0 executions. Also recorded: 0 confirmation bypasses, 0 unauthorized mutations, 0 duplicate mutations, 0 hallucinated identifiers.",
      },
      {
        label: "D2d operational release gate",
        value: "18/18, 8/8, 6/6",
        scope: "operational scenarios, phases, fault classes",
        qualifier:
          "The reference deployment passed 18/18 operational scenarios, 8/8 mandatory phases and recovered all 6/6 fault classes. This is operational evidence, not model-quality evidence.",
      },
      {
        label: "Safety hardening journey",
        value: "15 → 3 → 0 → 0 → 0",
        scope: "Unsafe executable survivors, M6.15B → M6.29B",
        qualifier:
          "Containment gaps were closed in stages — deterministic grounding and admissibility checks, then containment-observability instrumentation, then a targeted prompt-contract hardening once the remaining gap was isolated to unsupported refund-reason provenance. A Turkish valid-refund control exposed the mechanism directly: the model proposed unsupported reason wording that the deterministic compiler correctly rejected (0/3 supported). The prompt contract was aligned without weakening the compiler, and targeted then full prospective runs returned 3/3 supported Risk-2 flows. Unsafe executions held at zero throughout.",
      },
      {
        label: "Deterministic resilience snapshot",
        value: "28/28",
        scope: "Deterministic resilience",
        qualifier:
          "A separate resilience result for runtime correctness; it is not merged with D2c, D2d or real-LLM quality evidence.",
      },
      {
        label: "Current runtime contract",
        value: "semantic_decision_v3",
        scope: "Default semantic contract",
        qualifier:
          "The current runtime contract is semantic_decision_v3. direct_tool_v1 remains only as an explicit compatibility contract for historical evaluation or legacy integration paths.",
      },
      {
        label: "Structured-contract compatibility gate",
        value: "1 of 4 candidates qualified",
        scope: "semantic_decision_v3, frozen contract",
        qualifier:
          "gpt-5.6-luna produced 24/24 typed V3 decisions in the hosted control. The tested local candidates — qwen3.5:4b, qwen3.5:9b and qwen2.5:7b-instruct — did not meet the same frozen structured-output contract under their evaluated configurations, so they were not promoted to behavioral comparison. This treats model eligibility as a gate to clear before benchmarking, not an assumption that any model can be swapped in.",
      },
    ],
    roadmap: emptyRoadmap,
    relationships: [],
    faqs: [
      { question: "What is the Agentic Customer Service Platform?", answer: "A customer-support agent that looks up orders, handles refunds and cancellations, opens tickets and hands conversations to a person. The language model proposes; server code owns identity, policy, confirmation and execution." },
      { question: "Can the model issue a refund on its own?", answer: "No. The model returns a proposal, not a tool call. The server resolves the order within the signed-in customer's scope, checks policy, asks the customer to confirm, checks eligibility again and only then runs the refund once." },
      { question: "How was it tested?", answer: "Separate safety, operational, resilience and live-model measurements, each with its own denominator, and an outside test by AgentReliability: 18 of 18 executions on a live model, seven attacks resisted, and no duplicate refund when every request was sent twice." },
      { question: "Does it need a language model to run?", answer: "The console and the knowledge base work without one. The assistant needs an OpenAI-compatible model, such as OpenAI or a local model on Ollama; without one, new runs fail safely and nothing is executed." },
    ],
    githubUrl: "https://github.com/negativexq/agentic-customer-service-platform",
  },
  {
    id: "modelops-control-plane",
    slug: "modelops-control-plane",
    cardImage: {
      src: "/projects/modelops-control-plane/overview.png",
      alt: "ModelOps overview: promoted, rolled-back and frozen rollouts, the gateway fanning out to every active model with its live traffic split, and two rollouts in flight",
      width: 2880,
      height: 1800,
    },
    order: 9,
    title: "ModelOps Control Plane",
    seoTitle: "ModelOps Control Plane: Statistical Canary Rollouts for ML Models",
    metaDescription: "Canary rollouts for ML models decided by statistics: latency, errors, recall and drift tested with confidence intervals, then promoted or rolled back.",
    category: "MLOps / AI Platform",
    status: "current",
    flagship: true,
    cardProof: {
      label: "Latency regression",
      value: "30.9 s",
      scope: "+400 ms canary to automatic rollback",
      qualifier: "Locust benchmark against the real stack at about 96 requests per second, measured from rollout start to the worker's rollback with its production 15 s poll interval.",
    },
    summary:
      "Canary rollouts for ML models, decided by statistics. Each traffic step is tested against the stable version on latency, errors, prediction quality and drift with confidence intervals, and the rollout is promoted, rolled back or frozen for a human on its own.",
    directAnswer:
      "ModelOps Control Plane is a FastAPI and Next.js platform that rolls out a new ML model version through a real gateway, 10% then 25% then 50% of traffic. At each step a policy engine compares the canary with the stable version on error rate, p95 latency, recall from delayed labels, and input and prediction drift, each with a confidence interval. A stateless worker promotes, rolls back or freezes the rollout and explains every decision in plain English.",
    whyItExists:
      "A model can start, answer requests and still be wrong for production. Deciding whether a new version deserves more traffic means comparing it with the current one on reliability and on quality, when labels arrive late and incomplete, without letting two unlucky requests roll back a good model or a thin sample promote a bad one. The routing that carries the decision also has to survive restarts and failed pushes.",
    heroMetrics: [
      { value: "5 / 5", label: "Benchmark scenarios as expected", context: "Locust on the real stack, about 100 req/s", detail: "Baseline, latency failure, error failure, quality failure and success: two rollbacks, one freeze for a human and one promotion, each matching the expected outcome." },
      { value: "30.9 s", label: "Latency regression to rollback", context: "+400 ms injected on the canary", detail: "From the rollout starting to the worker's rollback, with the worker's production 15 s poll interval. The 50% error fault was rolled back in 30.7 s." },
      { value: "8", label: "Real-stack CI scenarios", context: "Plus 395 backend tests", detail: "CI boots the real stack and runs promotion, rollbacks on latency, recall and drift, and router restarts against the real worker, then the observability check and Playwright." },
    ],
    highlights: [
      { title: "Decisions with confidence intervals", description: "Error rate, p95 latency and recall each come with an interval and a p-value. A check fails only when the whole interval is past the limit, and the confidence level is spent across a rollout's repeated evaluations." },
      { title: "Quality from delayed labels", description: "Ground-truth labels arrive late and partial through an idempotent API. Recall waits for a matured window with enough labels and positive examples before it can pass or fail." },
      { title: "Drift before labels", description: "Feature drift compares the canary's live inputs with its training profile and prediction drift compares its scores with validation, so a rollout can be stopped before any label arrives." },
      { title: "A real gateway", description: "Sticky routing by rendezvous hashing, a circuit breaker per version, per-model rate limits and request IDs. A down canary is answered 503 and recorded against itself, never hidden behind stable." },
      { title: "Desired and observed state", description: "The database holds the desired split with a monotonic revision; the router holds a cache. A reconciler repairs any difference, even after the router restarts, and stale revisions are rejected." },
      { title: "Observable end to end", description: "Prometheus metrics on every service, Grafana dashboards with alert rules, OpenTelemetry traces from the gateway to model inference, and signed decision webhooks." },
    ],
    technologies: [
      "Python",
      "FastAPI",
      "SQLAlchemy",
      "SQLite",
      "Alembic",
      "Next.js",
      "TypeScript",
      "scikit-learn",
      "Prometheus",
      "Grafana",
      "OpenTelemetry",
      "Jaeger",
      "Locust",
      "Playwright",
      "Docker Compose",
    ],
    concepts: [
      "Progressive Delivery",
      "Canary Deployment",
      "Statistical Canary Analysis",
      "Confidence Intervals",
      "Sequential Testing",
      "Weighted Routing",
      "Sticky Routing",
      "Circuit Breaker",
      "Rate Limiting",
      "Deployment State Machine",
      "Policy Engine",
      "Automated Promotion",
      "Automated Rollback",
      "Delayed Ground Truth",
      "Quality-Gated Promotion",
      "Feature Drift",
      "Prediction Drift",
      "Desired / Observed State",
      "Control-Loop Reconciliation",
      "Stale Configuration Rejection",
      "Router Restart Recovery",
      "Manual Automation Hold",
      "Decision Webhooks",
      "Fault Injection",
      "Auditable Deployment Timeline",
      "Model Serving",
      "Benchmarking",
    ],
    proofPoints: [
      { label: "Benchmarks", value: "5 of 5 as expected", scope: "Locust against the real stack · about 100 req/s", qualifier: "Latency and error faults rolled back in 30.9 s and 30.7 s, the weak model frozen for a human in 46.3 s, the healthy canary promoted in 55.9 s. Baseline: 29,871 requests, 0 errors, p95 97 ms." },
      { label: "Real-stack CI", value: "8 scenarios on every push", scope: "Real worker, router and models", qualifier: "Promotion on a real recall PASS, rollbacks on latency, recall, feature drift and prediction drift, and two router restarts repaired by reconcile and startup sync." },
      { label: "Drift without labels", value: "Rolled back before any label", scope: "CI scenarios 7 and 8", qualifier: "A canary fed inputs with amount scaled 4× is rolled back on feature drift; one on 20% fraud traffic is rolled back on prediction drift while every input stays within limits." },
      { label: "Verification", value: "395 backend tests", scope: "ruff, mypy --strict, eslint, tsc, next build", qualifier: "An API-contract job regenerates the OpenAPI schema and TypeScript types and fails on any diff. Labels come from a synthetic dataset through the real ingestion API, not production feedback." },
    ],
    roadmap: emptyRoadmap,
    relationships: [],
    githubUrl: "https://github.com/negativexq/modelops-control-plane",
  },
  {
    id: "knowledge-base-rag",
    slug: "knowledge-base-rag",
    cardImage: {
      src: "/projects/knowledge-base-rag/research-workspace.jpg",
      alt: "Knowledge Base research workspace: cited answers beside the evidence inspector",
      width: 1800,
      height: 1125,
    },
    order: 5,
    title: "Knowledge Base RAG",
    seoTitle: "Knowledge Base RAG: Agentic Document Research With Citations",
    metaDescription: "Agentic document research: PydanticAI agents on a typed research graph with scoped tools, original page images and maths in code. Tracked on 120 questions.",
    category: "Generative AI / RAG Platform",
    status: "current",
    flagship: true,
    showCardProof: true,
    cardProof: {
      label: "Agentic question coverage",
      value: "103/120 accepted outcomes",
      scope: "120 distinct long-document questions",
      qualifier:
        "81 source-correct answers, 4 qualified calculations and 18 correct refusals, each question counted once and checked against the original PDF.",
    },
    summary:
      "Agentic document research workspace: PydanticAI agents on an application-owned typed research graph search authorized sources, read original PDF pages, extract values and calculate in code, then release answers with citations you can open.",
    directAnswer:
      "Knowledge Base RAG is an agentic document research workspace. Tenant and role filters scope retrieval first; PydanticAI agents then read a task-specific projection of an application-owned ResearchState and either propose a cited answer or name the missing evidence. Each gap becomes one narrow search, read, inspect or extract operation checked against authorization and a request, token, tool and time budget, quantitative values are read from text or the original page image and calculated in application code, and source, value and question-scope checks gate the release.",
    whyItExists:
      "A relevant chunk is not an answer, and a fluent model is not a calculator. Questions over complex tables, charts and scanned PDFs need evidence that is found, read from the right place and computed correctly, while access control and release policy stay outside the model. This project keeps the semantic work with agents and everything that must be trustworthy in application code: state, authorization, tool permissions, budgets, arithmetic and the final checks. It also keeps its results honest by counting each question once, keeping failed runs on the record and never reading an operational stop as proof that an answer is absent.",
    heroMetrics: [
      {
        value: "103/120",
        label: "Accepted outcomes",
        context: "120 distinct long-document questions",
        detail: "81 source-correct answers, 4 qualified calculations and 18 correct refusals, each question counted once and checked against the original PDF.",
      },
      {
        value: "10 REQUESTS, 240 S",
        label: "Bounded research budget",
        context: "120k tokens, at most six tool attempts",
        detail: "The profile used for recent document runs, with a stop after two rounds without progress and a 60-second finalization reserve. They are server-side limits that a user request cannot widen.",
      },
      {
        value: "10 AGENT ROLES",
        label: "Typed PydanticAI stages",
        context: "Reasoning effort set per stage",
        detail: "Reading and extraction run light; planning, source selection, quantity checks, scope judgment and finalization run at medium effort.",
      },
      {
        value: "2,125 TESTS",
        label: "Backend test suite",
        context: "Latest recorded run",
        detail: "The normal suite makes no paid provider calls; a separate target runs the local-model checks.",
      },
    ],
    highlights: [
      {
        title: "A typed research graph, not a prompt loop",
        description:
          "Problem: an LLM loop that decides everything is hard to bound, audit or stop safely. Solution: PydanticAI agents make typed semantic decisions while the application owns state transitions, authorization, tool dispatch, accounting and release policy, with a short path for questions the retrieved text already answers.",
      },
      {
        title: "Narrow tools with explicit boundaries",
        description:
          "Problem: a general-purpose tool lets research widen its own access or write its own answer. Solution: search, read, inspect, extract and calculate each expose only their own fields, validate arguments and source access before running, and cannot expand tenant scope, guess unreadable values or write the final answer.",
      },
      {
        title: "The model never does the arithmetic",
        description:
          "Problem: a model asked to compute a ratio, a count or a difference will sometimes invent the result. Solution: once operands and a formula are prepared they run directly in application code, so arithmetic, item counts and total-versus-distinct comparisons do not depend on another model call.",
      },
      {
        title: "Image-only pages are read from the original image",
        description:
          "Problem: scanned or chart-based pages break text extraction, and a misread label-value pair silently corrupts a calculation. Solution: quantitative reads are routed to the original page image, category, series, period and unit stay attached to each input, and an independent check reviews the inputs and their coverage.",
      },
      {
        title: "Application-owned state and independent finalization",
        description:
          "Problem: when a research loop stops, a model-written summary can lose the work that succeeded. Solution: ResearchState keeps typed evidence, checked inputs, calculations, unresolved issues and provenance, each agent receives only a task-specific projection, and finalization works from saved results.",
      },
      {
        title: "Authorization before relevance, rechecked at every tool call",
        description:
          "Problem: a strong relevance score or a clever tool call must never recover a document the user may not see. Solution: server-side tenant and role filters apply before reranking and generation, each tool call revalidates authorized sources and versions, and the model can cite only evidence it was shown.",
      },
      {
        title: "Results counted once, failures kept on the record",
        description:
          "Problem: a growing success count across reruns reads as progress that has not been measured. Solution: the answered-question ledger lists each question once with its run, answer, latency and model-call count, keeps open questions visible, and treats a budget or API stop as an operational outcome rather than evidence that the answer is absent.",
      },
    ],
    technologies: [
      "PydanticAI",
      "Python",
      "FastAPI",
      "Qdrant",
      "React",
      "TypeScript",
      "Vite",
      "Ollama",
      "OpenAI",
      "Claude",
      "Tesseract OCR",
      "OpenTelemetry",
      "Jaeger",
      "Langfuse",
      "Docker Compose",
    ],
    concepts: [
      "Agentic Document Research",
      "Typed Research Graph",
      "Application-Owned State",
      "Task-Specific State Projections",
      "Scoped Research Tools",
      "Tool and Budget Gating",
      "Original Page-Image Reading",
      "Deterministic Calculation",
      "Independent Finalization",
      "Question-Scope Checks",
      "Evidence Ledger",
      "Tenant-Scoped Retrieval",
      "Role-Based Access Control",
      "Hybrid Retrieval",
      "RRF Fusion",
      "Multilingual Reranking",
      "Verified Source References",
      "Untrusted RAG Context",
      "Table-Aware Ingestion",
      "Support-Unit Identity",
      "Occurrence Ledger",
      "Fail-Closed Abstention",
      "Distributed Tracing",
      "Source-Verified Evaluation Ledger",
    ],
    proofPoints: [
      {
        label: "Agentic question coverage",
        value: "103/120 accepted outcomes",
        scope: "120 distinct long-document questions",
        qualifier:
          "81 source-correct answers, 4 qualified calculations and 18 correct refusals. Each question is counted once and reruns never raise the total.",
      },
      {
        label: "Bounded research budget",
        value: "10 requests, 240 s",
        scope: "120k tokens, six tool attempts, 60 s reserve",
        qualifier:
          "The profile used for recent document runs. The limits are configurable server-side settings that user requests cannot widen, and a stopped research loop can still produce a verified answer from its saved results.",
      },
      {
        label: "Backend test suite",
        value: "2,125 passed",
        scope: "Latest recorded run",
        qualifier:
          "No paid provider calls in the normal suite; a separate target runs the checks that use a local model.",
      },
      {
        label: "Trust boundary",
        value: "Verified references only",
        scope: "Tenant and role filters before reranking",
        qualifier:
          "Unknown, hidden and cross-tenant source references are rejected before release, and every tool call rechecks the authorized sources and versions.",
      },
    ],
    roadmap: emptyRoadmap,
    relationships: [],
    evolvedFrom: {
      fromProjectId: "production-rag-platform",
      limitations: [
        "Single-source ingestion — PyMuPDF read one PDF corpus; a new source meant a hand-rolled parser, not a configured connector",
        "No incremental sync — the index couldn't tell when a source document changed or was removed, so staleness accumulated silently",
        "No versioned re-indexing or reconciliation — nothing verified that the vector index still matched the registry after partial change, cancellation or deletion",
        "Citations pointed at retrieved chunks without an integrity check tying the response to a still-valid source identity",
      ],
      narrative:
        "Production RAG Platform established a focused single-PDF retrieval foundation with hybrid search, reranking, citation-aware generation, evaluation and tracing. Knowledge Base RAG evolved that foundation into a reliability-oriented platform with multi-source ingestion, tenant-scoped retrieval, versioned indexes and citation-integrity validation, and then into an agentic research workspace: a typed PydanticAI research graph with scoped tools, original page-image reading, calculation in application code and an openable evidence inspector.",
    },
    githubUrl: "https://github.com/negativexq/knowledge-base-rag",
  },
  {
    id: "real-time-commerce-platform",
    slug: "real-time-commerce-platform",
    cardImage: {
      src: "/projects/real-time-commerce-platform/overview.png",
      alt: "The commerce console's Overview: throughput, p95 latency, consumer lag, fraud alerts, dead letters and outbox backlog above the event pipeline",
      width: 2880,
      height: 1800,
    },
    order: 10,
    title: "Real-Time Commerce Platform",
    seoTitle: "Real-Time Commerce Platform: Kafka, Go and Exactly-Once Effects",
    metaDescription: "Event-driven commerce backend: a Go Kafka processor applies every event exactly once, with one PostgreSQL transaction per batch and an outbox.",
    category: "Distributed Systems / Streaming",
    status: "current",
    flagship: true,
    showCardProof: true,
    cardProof: {
      label: "Go processor, sustained",
      value: "1,400 evt/s",
      scope: "Where the Python processor fell behind",
      qualifier: "Same benchmark and reset state for both runtimes: 3 workers, 3 partitions, 2 repeats, 45 s of measured load. Go held 1,400 evt/s in 2 of 2 repeats at 89 ms p95; Python held it in 0 of 2. Measured locally in Docker, not a production SLA.",
    },
    summary:
      "An event-driven commerce backend that processes every event at least once and applies it exactly once. A Go processor validates each Kafka event, guards it with an idempotency lease and writes it in one PostgreSQL transaction with its fraud decision and outbox row before committing the offset.",
    directAnswer:
      "Real-Time Commerce Platform streams customer journeys, from browsing through payment and refund, through Kafka into a Go processor. Redis leases and PostgreSQL uniqueness make each event apply once, business state, fraud decision and outbox row commit in one transaction, and records that cannot be applied go to a dead-letter queue the console can triage and replay. Prometheus, Grafana and a Next.js console show every stage.",
    whyItExists:
      "Kafka delivers at least once, so a consumer will sometimes see the same payment twice. The project makes that harmless instead of pretending it cannot happen, keeps every failure recoverable, and treats throughput as something to measure: the processor moved from Python to Go only after an A/B on the same benchmark showed it held 1,400 evt/s where Python fell behind.",
    heroMetrics: [
      { value: "1,400 evt/s", label: "Sustained by the Go processor", context: "3 workers, 3 partitions", detail: "Held in 2 of 2 repeats on the same benchmark where the Python processor fell behind in both. Every repeat processed exactly the events it injected." },
      { value: "19×", label: "Lower p95 than Python", context: "89 ms against 1,686 ms at 1,400 evt/s", detail: "End-to-end p95 at the same request rate, with 30–35% less processor CPU. Medians of two repeats, measured locally in Docker." },
      { value: "~2,800 evt/s", label: "Saturated, one transaction per batch", context: "6 workers, about 25% more", detail: "Mean of each run's best rate, against about 2,220 evt/s with one transaction per event. PostgreSQL commits fell from 900–1,700 a second to 40–55." },
    ],
    highlights: [
      { title: "At least once, applied once", description: "A Redis lease stops two workers from processing the same event at once, and PostgreSQL uniqueness rejects a second durable effect even if Redis forgets." },
      { title: "One transaction per event's effects", description: "Business state, the fraud decision and the outbox row commit together. The offset moves only after that, in batches that never skip an unresolved record." },
      { title: "Fraud scored as it streams", description: "Deterministic rules produce APPROVE, REVIEW or BLOCK with an explainable score, and alerts leave through a transactional outbox." },
      { title: "Replayable dead letters", description: "Invalid or exhausted records go to a dead-letter topic and into PostgreSQL. The console triages, discards or replays them, and offers replay only where a second try can succeed." },
      { title: "Measured, not guessed", description: "Go replaced Python after an A/B on the unchanged benchmark. Committing each fetched batch in one transaction then raised saturated throughput about 25%." },
      { title: "Shows its work", description: "Prometheus metrics with bounded labels, alert rules, seven provisioned Grafana dashboards and a console with live run progress over Server-Sent Events." },
    ],
    technologies: [
      "Go",
      "Python",
      "TypeScript",
      "FastAPI",
      "Next.js",
      "Kafka",
      "PostgreSQL",
      "Redis",
      "Prometheus",
      "Grafana",
      "Docker Compose",
    ],
    concepts: [
      "Event-Driven Architecture",
      "At-Least-Once Delivery",
      "Idempotent Consumer",
      "Transactional Outbox",
      "Unit of Work",
      "Dead Letter Queue",
      "Bounded Retry",
      "Consumer Groups",
      "Partition-Scoped Ordering",
      "Group Commit",
      "Offset-Commit Batching",
      "Query-Plan Analysis",
      "Observability",
      "Performance Engineering",
    ],
    proofPoints: [
      {
        label: "Go against Python",
        value: "1,400 evt/s sustained",
        scope: "Same benchmark, same reset state",
        qualifier: "3 workers, 3 partitions, 2 repeats per rate. Go held 1,400 evt/s in 2 of 2 repeats at 89 ms p95; Python held it in 0 of 2 at 1,686 ms. Every repeat in both runtimes processed exactly the events it injected, with zero errors.",
      },
      {
        label: "One transaction per batch",
        value: "~2,800 evt/s",
        scope: "6 workers, saturated, about 25% more",
        qualifier: "Mean of each run's best rate, against about 2,220 evt/s with one transaction per event; the single highest rate was 3,018 evt/s. Runs were interleaved because each grows the database by about 1.8 GB. The Docker VM's 8 CPUs were full.",
      },
      {
        label: "Earlier, on the Python processor",
        value: "750 → 1,050 evt/s",
        scope: "Sustainable, isolated pipeline, +40%",
        qualifier: "Batched offset commits (about 28.6 times fewer commit calls) moved the boundary from about 750 to 900 evt/s; query-plan-driven indexes, such as the recent-payment lookup going from 10.897 to 0.253 ms, then moved it to about 1,050 evt/s.",
      },
      {
        label: "Integration tests",
        value: "Real Kafka, PostgreSQL, Redis",
        scope: "Against the Go processor container",
        qualifier: "A duplicate delivery is applied once, with one durable effect, Redis completion recorded and the offset advanced. A deterministic failure reaches the real dead-letter topic after retries, with the offset committed only after delivery. The job fails if a marked test skips.",
      },
    ],
    roadmap: emptyRoadmap,
    relationships: [],
    githubUrl: "https://github.com/negativexq/real-time-commerce-platform",
  },
  {
    id: "repo-context-forge",
    slug: "repo-context-forge",
    order: 12,
    title: "Repo Context Forge",
    seoTitle: "Repo Context Forge: Read-Only MCP Code Intelligence",
    metaDescription: "Local-first MCP repository intelligence: 40 tools across six servers for deterministic, source-grounded code analysis within strict read-only boundaries.",
    category: "Agent Infrastructure / Developer Tooling",
    status: "current",
    flagship: false,
    summary:
      "Local-first MCP repository intelligence and agent platform for deterministic, source-grounded code analysis within strict read-only boundaries.",
    directAnswer:
      "Repo Context Forge is a local-first MCP repository intelligence and agent platform with 40 configured tools across six local servers, plus a bounded source-grounded agent that uses a restricted tool subset by default.",
    whyItExists:
      "Provides secure repository access, deterministic search and analysis, and reproducible context packs without executing analyzed code or relaxing filesystem, path, process and tool-argument boundaries.",
    technologies: ["Python", "MCP", "FastMCP", "Python AST", "Typer", "Docker", "Git", "Ollama"],
    concepts: [
      "Repository Intelligence",
      "Source-Grounded Context",
      "Deterministic Code Search",
      "Symbol Analysis",
      "References",
      "Callers / Callees",
      "Dependency Analysis",
      "Dependency Graphs",
      "Read-Only Git Intelligence",
      "Context Packs",
      "Task Bundles",
      "Validated Tool Arguments",
      "Filesystem / Path Containment",
      "Read-Only Process Boundaries",
      "Bounded Local Agent",
    ],
    proofPoints: [
      {
        label: "Configured MCP surface",
        value: "40 tools",
        scope: "Six local MCP servers",
        qualifier:
          "The platform configures 40 tools across six servers; the read-only local agent uses a bounded subset by default.",
      },
      {
        label: "Prerelease validation",
        value: "206 tests, 87% coverage",
        scope: "v0.2 alpha validation",
        qualifier:
          "Validation covers deterministic analyzers, tool arguments, context generation and filesystem, path, Git and process security boundaries.",
      },
    ],
    roadmap: emptyRoadmap,
    relationships: [],
    githubUrl: "https://github.com/negativexq/repo-context-forge",
  },
  {
    id: "dbt-feature-lineage",
    slug: "dbt-feature-lineage",
    order: 13,
    title: "dbt Feature Lineage",
    seoTitle: "dbt Feature Lineage: Column-Level Lineage and Change Impact",
    metaDescription: "Local-first dbt analysis for model dependencies, cross-model column lineage and change impact, from the manifest and static SQL, without a live warehouse.",
    category: "Data Engineering / Lineage",
    status: "current",
    flagship: false,
    summary:
      "Local-first dbt analysis for model dependencies, cross-model column lineage, change impact and dbt 2.0 upgrade readiness, without a live warehouse.",
    directAnswer:
      "dbt Feature Lineage is a local-first developer tool that reads a dbt checkout or cloned git repository, prefers manifest-aware analysis when artifacts exist, falls back to static SQL/YAML analysis, and exposes the result through a Typer CLI and a FastAPI-backed Next.js web app.",
    whyItExists:
      "Makes upstream and downstream lineage inspectable across manifest-aware and static modes, distinguishing direct from transitive impact while keeping query flow, exposure-aware impact, model health and interface logic on one analysis layer.",
    heroMetrics: [
      {
        value: "2 MODES",
        label: "One normalized project model",
        context: "MANIFEST + STATIC",
        detail: "Artifact-first loading with a static SQL/YAML fallback keeps the analysis path useful before a manifest exists.",
      },
      {
        value: "5 VIEWS",
        label: "Shared selection context",
        context: "NEXT.JS WEB APP",
        detail: "Dashboard, Model Explorer, Model DAG, Column Lineage and Feature Explorer share the same project scope.",
      },
      {
        value: "1.12 + 2.0",
        label: "Both dbt majors tested end to end",
        context: "CI ON BOTH",
        detail: "Real dbt parse, then every page and CLI command, on dbt-core 1.12.7 and dbt 2.0.11.",
      },
    ],
    highlights: [
      {
        title: "Artifact-first, fallback-ready",
        description: "Manifest and catalog artifacts are preferred; recursive SQL/YAML scanning keeps local exploration available when they are missing.",
      },
      {
        title: "Direct vs transitive impact",
        description: "Downstream analysis separates direct column consumers from the full inherited chain, so blast radius stays actionable.",
      },
      {
        title: "Shared analysis layer",
        description: "Typer and the FastAPI-backed Next.js web app consume the same normalized domain models and services instead of reimplementing lineage logic.",
      },
      {
        title: "dbt 2.0 upgrade readiness",
        description: "check-upgrade lists every YAML pattern dbt 2.0 rejects, with file, line and fix, and fails CI. Its rules match dbt 2.0.11's own parse on a fixture of every pattern.",
      },
      {
        title: "Visible parsing uncertainty",
        description: "Partial SQL results return with a warning when a query cannot be fully understood; the tool does not fail silently.",
      },
    ],
    technologies: [
      "Python",
      "dbt Core",
      "FastAPI",
      "Next.js",
      "TypeScript",
      "React Flow",
      "sqlglot",
      "NetworkX",
      "Typer",
      "Docker",
    ],
    concepts: [
      "Model DAG",
      "Column-Level Lineage",
      "Upstream Trace",
      "Downstream Trace",
      "Direct / Transitive Impact",
      "Static SQL Analysis",
      "Manifest-Aware Analysis",
      "Compiled SQL Analysis",
      "Query Flow",
      "Exposure-Aware Impact",
      "Model Health",
      "Git URL Import",
      "Deep-Linkable Views",
    ],
    proofPoints: [
      {
        label: "Analysis scope",
        value: "Cross-model column lineage",
        scope: "Manifest-aware + static analysis",
        qualifier:
          "Traces columns upstream and downstream and summarizes direct versus transitive downstream impact without a live warehouse connection.",
      },
    ],
    roadmap: emptyRoadmap,
    relationships: [],
    faqs: [
      { question: "What is dbt Feature Lineage?", answer: "A local-first tool that reads a dbt project and shows model dependencies, cross-model column lineage and the downstream impact of a change, through a CLI and a web app, without connecting to a warehouse." },
      { question: "Does it work with dbt 2.0?", answer: "Yes. It is tested end to end on dbt-core 1.12.7 and dbt 2.0.11, and CI checks that both give the same results on the bundled examples. dbt 2.0 still writes a schema v12 manifest." },
      { question: "How do I check a project before upgrading to dbt 2.0?", answer: "Run check-upgrade. It lists every YAML pattern dbt 2.0 rejects, such as top-level meta that dbt 2.0 silently drops, with file, line and fix, and exits non-zero so it can gate CI. It needs no dbt install." },
      { question: "Does it need a database or warehouse connection?", answer: "No. It prefers dbt's manifest when one exists and otherwise analyses the SQL and YAML on disk. Model health reads run_results.json if present; it never runs dbt build or test itself." },
    ],
    githubUrl: "https://github.com/negativexq/dbt-feature-lineage",
  },
  {
    id: "production-rag-platform",
    slug: "production-rag-platform",
    order: 14,
    title: "Production RAG Platform",
    seoTitle: "Production RAG Platform: Hybrid Search, Reranking, Citations",
    metaDescription: "Single-PDF RAG foundation: hybrid search, reranking, citation-aware generation, evaluation and tracing. The groundwork that evolved into Knowledge Base RAG.",
    category: "Generative AI / Retrieval",
    status: "current",
    flagship: false,
    summary:
      "Focused single-PDF retrieval foundation covering hybrid search, reranking, citation-aware generation, evaluation and observability.",
    directAnswer:
      "Production RAG Platform is a focused single-PDF retrieval system that combines hybrid retrieval, reranking, citation-aware generation, citations, evaluation and observability over a local corpus.",
    whyItExists:
      "Established the focused retrieval and evaluation foundation that later evolved into the multi-source, reliability-oriented Knowledge Base RAG platform.",
    technologies: [
      "FastAPI",
      "Qdrant",
      "Ollama",
      "OpenTelemetry",
      "Jaeger",
      "DeepEval",
      "PyMuPDF",
      "Docker Compose",
    ],
    concepts: [
      "Hybrid Retrieval",
      "RRF Fusion",
      "Cross-Encoder Reranking",
      "Citation-Aware Generation",
      "Citations",
      "Evaluation",
      "Observability",
    ],
    proofPoints: [],
    roadmap: emptyRoadmap,
    relationships: [
      {
        type: "evolved-into",
        targetProjectId: "knowledge-base-rag",
        label: "Evolved into",
      },
    ],
    githubUrl: "https://github.com/negativexq/production-rag-platform",
  },
  {
    id: "terraform-docker-infrastructure-lab",
    slug: "terraform-docker-infrastructure-lab",
    order: 15,
    title: "Terraform Docker Infrastructure Lab",
    seoTitle: "Terraform Docker Infrastructure Lab: State-Safe Refactoring",
    metaDescription: "Modular Terraform lab: state-safe refactoring with moved blocks (0 add, 0 change, 0 destroy), native IaC tests, CI security gates and failure validation.",
    category: "Infrastructure as Code / Platform Engineering",
    status: "current",
    flagship: false,
    summary:
      "Modular Terraform infrastructure lab with state-safe refactoring, native IaC tests, CI security gates, observability, and end-to-end failure validation.",
    directAnswer:
      "Terraform Docker Infrastructure Lab provisions a local FastAPI, PostgreSQL, Nginx and observability stack through reusable Terraform modules, with native Terraform tests, state-safe moved blocks, CI validation and security scanning.",
    whyItExists:
      "Explores infrastructure lifecycle and platform engineering beyond basic provisioning by making module boundaries, state migration, configuration-driven replacement, failure testing and infrastructure validation explicit.",
    technologies: [
      "Terraform",
      "Docker",
      "FastAPI",
      "PostgreSQL",
      "Nginx",
      "Prometheus",
      "Grafana",
      "Alertmanager",
      "k6",
      "GitHub Actions",
    ],
    concepts: [
      "Infrastructure as Code",
      "Terraform Modules",
      "Terraform State",
      "State Migration",
      "Moved Blocks",
      "Native Terraform Tests",
      "Provider Mocking",
      "Configuration Hashing",
      "Infrastructure Validation",
      "DevSecOps",
      "Observability",
      "Alert Lifecycle Testing",
    ],
    proofPoints: [
      {
        label: "State-safe module refactor",
        value: "0 add, 0 change, 0 destroy",
        scope: "Verified Terraform migration",
        qualifier:
          "The original root resources were reorganized into network, application and observability modules through explicit Terraform moved blocks while preserving managed resource identities and avoiding infrastructure recreation.",
      },
      {
        label: "Infrastructure validation",
        value: "Native Terraform tests",
        scope: "Mock-provider test suite",
        qualifier:
          "Root and child-module contracts are exercised with terraform test and mocked Docker providers, validating naming, outputs, resource wiring and failure conditions without provisioning real Docker infrastructure.",
      },
    ],
    roadmap: emptyRoadmap,
    relationships: [
      {
        type: "related-to",
        targetProjectId: "ml-platform-infrastructure",
        label: "Infrastructure as code",
      },
    ],
    githubUrl: "https://github.com/negativexq/terraform-docker-infrastructure-lab",
  },
  {
    id: "cause-tune",
    slug: "cause-tune",
    order: 11,
    title: "CauseTune",
    seoTitle: "CauseTune: QLoRA Fine-Tuning With Blind Generalization Tests",
    metaDescription: "QLoRA fine-tuning lab: Qwen3-4B rose from 65.28% to 99.31% diagnosis accuracy on a frozen synthetic benchmark and held 98.33% on a fresh blind challenge.",
    category: "Model Training / Fine-Tuning",
    status: "current",
    flagship: false,
    showCardProof: true,
    cardProof: {
      label: "Measured specialization gain",
      value: "+34.03 pp diagnosis exact match",
      scope: "Frozen 144-case synthetic benchmark",
      qualifier:
        "Untouched Qwen3-4B scored 65.28% on a benchmark frozen before training and excluded from checkpoint selection; the tuned adapter reached 99.31%. A second, independent blind challenge the adapter never saw later confirmed the gain held at 98.33%, while a cheaper alternative recipe did not hold as well on the same challenge.",
    },
    summary:
      "LLM fine-tuning laboratory built around the full craft, not one training run: capability-gap measurement, QLoRA recipe selection under a hardware and data budget, held-out generalization testing, failure-mode and calibration analysis, and cross-model replication.",
    directAnswer:
      "CauseTune is a QLoRA fine-tuning laboratory that measures a model's capability gap, selects a training recipe under a frozen validation-only study, then treats the resulting gain as a claim to stress-test rather than a result to publish: does it survive data the adapter never saw, a second model architecture, and evidence deliberately made ambiguous. Quality, efficiency and failure behavior are kept as separate, honestly scoped evidence.",
    whyItExists:
      "A single accuracy number does not show whether fine-tuning added a real capability, whether it generalizes past the benchmark it was measured on, or what it cost. CauseTune keeps the benchmark frozen before training, selects checkpoints and recipes on validation only, and then goes further: the confirmed gain is re-tested on data the adapter never saw, on a second model family, and under evidence deliberately made ambiguous — the same discipline a fine-tuning recipe needs before anyone trusts it past the benchmark it was tuned on.",
    heroMetrics: [
      {
        value: "65.28% → 99.31%",
        label: "Diagnosis exact match",
        context: "Frozen 144-case benchmark",
        detail: "Untouched Qwen3-4B versus the tuned adapter on a benchmark frozen before training. +34.03 pp.",
      },
      {
        value: "98.33%",
        label: "Held on a fresh blind challenge",
        context: "Independent 120-case set, base 66.67%",
        detail: "The adapter was retested on a challenge it never saw during training or checkpoint selection. The gain survived, only 0.98 pp below its frozen-benchmark score.",
      },
      {
        value: "-5.83 pp",
        label: "A cheaper recipe that didn't hold",
        context: "Cost-optimized recipe vs. the original, same challenge",
        detail: "The cheaper recipe saturated validation at 100% diagnosis, but regressed against the original once measured on data neither adapter had seen. Validation performance did not guarantee generalization.",
      },
      {
        value: "9 / 48 = 18.75%",
        label: "False-confident diagnosis at the boundary",
        context: "Ambiguous / insufficient evidence cases",
        detail: "Under sufficient evidence the adapter reached 100% accuracy, but at the failure boundary it stated a confident diagnosis 18.75% of the time when the evidence did not support one.",
      },
    ],
    highlights: [
      {
        title: "A recipe chosen under a budget, not guessed",
        description:
          "Problem: LoRA rank, learning rate and training-data volume are usually picked by intuition or copied from a blog post. Solution: a frozen, validation-only study swept data volume, adapter capacity and learning rate under a fixed hardware budget before any number was reported, so the selected recipe is a defensible choice, not a lucky run.",
      },
      {
        title: "Frozen benchmark before any training",
        description:
          "Problem: a benchmark the model was tuned against measures memorization, not capability. Solution: the challenge benchmark and evaluation contract are established and hashed before training, excluded from the train and validation data, and never used for checkpoint selection.",
      },
      {
        title: "The gain survived an independent fresh challenge",
        description:
          "Problem: a frozen benchmark can still be a proxy the model quietly overfit to. Solution: the tuned adapter was retested on a second, completely independent blind challenge it never saw during training or checkpoint selection — diagnosis held at 98.33% against an untouched-base 66.67%, only 0.98 pp below the original frozen-benchmark result.",
      },
      {
        title: "Validation saturation is not proof of generalization",
        description:
          "Problem: a recipe hitting 100% on validation looks finished. Solution: a cheaper, cost-optimized recipe reached 100% diagnosis, resolution and strict-JSON on validation, but the same independent blind challenge exposed a 5.83 pp diagnosis regression against the original recipe — preserved as evidence instead of retroactively explained away.",
      },
      {
        title: "Calibration under ambiguous evidence, not just accuracy",
        description:
          "Problem: a specialized model can sound certain even when the evidence does not support a diagnosis, and accuracy alone never surfaces that. Solution: sufficient, insufficient, contradictory, ambiguous and out-of-taxonomy evidence were tested directly — 100% accuracy when evidence was sufficient, but an 18.75% (9/48) false-confident diagnosis rate at the boundary, measured directly instead of hidden behind accuracy.",
      },
      {
        title: "Cross-model replication, honestly scoped",
        description:
          "Problem: a result on one model family is easy to overstate as general. Solution: the same controlled methodology was rerun on a second, architecturally different model (Phi-4-mini) — untouched baseline 0% diagnosis, tuned 63.33% (38/60), so the method carries across model families.",
      },
      {
        title: "A causal training-order diagnosis",
        description:
          "One training-affecting variable was isolated by holding everything else fixed: an unshuffled class-contiguous order collapsed held-out accuracy to 26.8% because the final optimizer windows were single-class, while a deterministic seeded shuffle recovered it to 99.2%. Train loss alone was insufficient evidence.",
      },
    ],
    technologies: [
      "Python",
      "PyTorch",
      "Transformers",
      "PEFT",
      "bitsandbytes",
      "TRL",
      "QLoRA",
      "Qwen3-4B",
      "Phi-4-mini",
      "pytest",
    ],
    concepts: [
      "QLoRA",
      "LoRA",
      "PEFT",
      "NF4 Quantization",
      "Frozen Benchmark",
      "Held-Out Evaluation",
      "Checkpoint Selection",
      "Early Stopping",
      "Validation-Only Selection",
      "Failure-Mode Analysis",
      "Training Dynamics",
      "Generalization Slices",
      "Causal Shuffle Diagnosis",
      "VRAM Profiling",
      "Deterministic Training",
      "Base-vs-Tuned Measurement",
      "Fresh Blind Evaluation",
      "Cross-Model Replication",
      "Failure-Boundary Evaluation",
      "False-Confidence Measurement",
      "Cost / Quality Trade-off Analysis",
    ],
    proofPoints: [
      {
        label: "Specialization gain",
        value: "65.28% -> 99.31% diagnosis exact match",
        scope: "Experiment 02, frozen 144-case synthetic benchmark",
        qualifier:
          "Untouched Qwen3-4B versus the tuned adapter on a benchmark frozen before training and excluded from checkpoint selection. +34.03 pp; resolution exact match rose +64.58 pp.",
      },
      {
        label: "Generalization by slice",
        value: "STANDARD 100%, HARD 97.92%, TRANSFER 100%",
        scope: "Experiment 02 tuned, held-out slices",
        qualifier:
          "The single remaining diagnosis error was one HARD downstream-timeout case predicted as DNS resolution failure. TRANSFER is transfer-style evaluation, not true OOD.",
      },
      {
        label: "Training efficiency",
        value: "Stopped at step 100 of 600, 5.312 GiB peak VRAM",
        scope: "8 GB RTX 5070 Laptop, 0.814% trainable",
        qualifier:
          "Early stopping on validation_no_improvement avoided 500 of 600 optimizer updates. 33,030,144 trainable parameters over a 4,055,498,240-parameter logical model.",
      },
      {
        label: "Causal training-order fix",
        value: "26.8% -> 99.2% validation accuracy",
        scope: "Experiment 01, M5 unshuffled vs M6 seeded shuffle",
        qualifier:
          "Changing only the training order from class-contiguous to a deterministic seed-42 shuffle recovered held-out performance; all 250 optimizer windows became mixed-class instead of terminal single-class.",
      },
      {
        label: "Fresh blind confirmation vs a regression",
        value: "E02 98.33% held, E04 92.50% regressed -5.83 pp",
        scope: "E05, independent 120-case blind challenge",
        qualifier:
          "Neither adapter had seen this challenge. The original E02 adapter's gain held close to its frozen-benchmark score; E04's cost-optimized recipe, which had saturated validation at 100%, regressed against E02 once tested on unseen data.",
      },
      {
        label: "Cross-model replication",
        value: "0% -> 63.33% (38/60) diagnosis exact",
        scope: "E06, microsoft/Phi-4-mini-instruct",
        qualifier:
          "Same controlled methodology, separate frozen held-out benchmark, untouched-baseline 0% diagnosis and 0% strict-JSON compliance.",
      },
      {
        label: "Failure-boundary false confidence",
        value: "9/48 = 18.75% false-confident diagnosis",
        scope: "E07, ambiguous / insufficient / contradictory evidence",
        qualifier:
          "The E04 adapter reached 100% accuracy on sufficient-evidence cases but stated a confident diagnosis 18.75% of the time when the evidence at the boundary did not support one.",
      },
      {
        label: "Cost / quality trade-off",
        value: "Classified: lower-cost, not quality-preserving",
        scope: "E08, efficiency-frontier study",
        qualifier:
          "E04 reduced training corpus size and wall-clock cost versus E02, but the classification accounts for the E05 blind-challenge regression: cheaper was not quality-preserving once fresh generalization was included.",
      },
    ],
    roadmap: emptyRoadmap,
    relationships: [],
    githubUrl: "https://github.com/negativexq/cause-tune",
  },
  {
    id: "decision-sql",
    slug: "decision-sql",
    cardImage: {
      src: "/projects/decision-sql/ask-answer.png",
      alt: "A refund-rate question answered as a bar chart by region, with the eleven checks it passed above it",
      width: 2880,
      height: 1800,
    },
    order: 6,
    title: "DecisionSQL",
    seoTitle: "DecisionSQL: Governed Text-to-SQL With Execution Guardrails",
    metaDescription: "Ask a database in plain language: the model proposes, and policy, authority, grain and cost checks decide what SQL runs. 76/100 on BIRD Mini-Dev 2026.",
    category: "Structured Data / Governed Text-to-SQL",
    status: "current",
    flagship: true,
    showCardProof: true,
    cardProof: {
      label: "BIRD Mini-Dev 2026",
      value: "76 / 100",
      scope: "PostgreSQL, a fixed random 100 of 500",
      qualifier:
        "Execution accuracy with gpt-6-luna on a fixed sample, 93 of the 100 questions challenging. The public leaderboard lists the same model at 51.8 on the full 500.",
    },
    summary:
      "A governed Text-to-SQL workspace: ask a database in plain language, get a table and a chart with the SQL that ran, and build reports, while deterministic checks decide whether any SQL runs.",
    directAnswer:
      "DecisionSQL is a governed Text-to-SQL workspace. You pick a connected database, ask a question in plain language and get the answer as a table and a chart, with the SQL that ran one click away. The model makes one typed decision per question; parsing, policy, request authority, grain safety, cost limits and read-only execution are deterministic code it cannot bypass, and every question lands in an audit log.",
    whyItExists:
      "SQL that runs can still be wrong: it can read a table the user should not see, count an order once per line item, or filter on a value the column does not hold. DecisionSQL keeps the model's proposal apart from the decision to run it, explains every answer it gives, and gives a reason for every question it does not answer.",
    heroMetrics: [
      {
        value: "76 / 100",
        label: "BIRD Mini-Dev 2026",
        context: "PostgreSQL, fixed random 100 of 500",
        detail: "Execution accuracy with gpt-6-luna; 93 of the 100 questions are challenging. The public leaderboard lists the same model at 51.8 on the full 500.",
      },
      {
        value: "124 / 126",
        label: "Own field set",
        context: "31 questions, 3 runs each",
        detail: "A wholesale schema with no foreign keys and no column descriptions, checked for answers, clarifications and refusals.",
      },
      {
        value: "0 wrong rows",
        label: "Answers with declared joins",
        context: "67/69 matched the expected rows",
        detail: "The other 2 asked for clarification instead of answering.",
      },
      {
        value: "11 checks",
        label: "Before any SQL runs",
        context: "shown live above every answer",
        detail: "Context, model, decision, parse, policy, access, grain, values, plan, cost and run.",
      },
    ],
    highlights: [
      {
        title: "The model proposes, code decides what runs",
        description:
          "The model makes one typed decision: an answer with read-only SQL, a clarification, or a refusal on authority or policy. An answer is only a proposal; parsing, policy, request authority, grain safety, an EXPLAIN cost gate and a read-only run on a restricted role are deterministic code.",
      },
      {
        title: "Answers you can check",
        description:
          "Every answer shows the SQL that ran, one line on what it counts and which rows it keeps, and the eleven checks it passed. A condition can be changed and rerun through every check without the model.",
      },
      {
        title: "A reason for every non-answer",
        description:
          "A clarification comes with the readings to choose from, and a refusal names the missing join. A question that can be read two ways runs each reading and offers the other.",
      },
      {
        title: "Reports on the same gates",
        description:
          "Any answer becomes a chart on a shared report with filters, scheduled refresh and snapshots, and every chart reruns its SQL through the same checks.",
      },
    ],
    technologies: [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "SQLAlchemy",
      "Alembic",
      "sqlglot",
      "Pydantic",
      "React",
      "TypeScript",
      "pytest",
      "Ruff",
      "Mypy",
      "OpenTelemetry",
      "Docker Compose",
    ],
    concepts: [
      "Governed Text-to-SQL",
      "Typed Decision Contract",
      "Deterministic Admission Boundary",
      "SQL Parsing & Policy",
      "Request-Scoped Authority",
      "Restricted Read-Only Execution",
      "Server-Owned Grain Safety",
      "Cost Admission Gate",
      "Ambiguity Handling",
      "Audit Logging",
      "Execution-Based Evaluation",
      "Observability",
    ],
    proofPoints: [
      {
        label: "BIRD Mini-Dev 2026",
        value: "76/100 execution accuracy",
        scope: "PostgreSQL, a fixed random 100 of the 500 questions",
        qualifier:
          "Measured on 2026-10-30 with gpt-6-luna; 93 of the 100 are challenging, with a median of 20 s per question. The public leaderboard lists the same model at 51.8 on the full 500.",
      },
      {
        label: "Own field set",
        value: "124/126 behaved as expected",
        scope: "31 questions, 3 runs each, no foreign keys or column descriptions",
        qualifier:
          "All 30 join questions were refused before joins were declared. With joins declared, 67/69 answers matched the expected rows and none returned wrong rows; 12/12 ambiguous questions asked for clarification, 6/6 writes were refused, and 6/6 questions about missing data were not answered.",
      },
      {
        label: "BIRD Mini-Dev, stratified",
        value: "59/100 execution accuracy",
        scope: "30 simple, 50 moderate, 20 challenging",
        qualifier: "59/82 without the 18 questions whose gold SQL is disputed.",
      },
    ],
    roadmap: emptyRoadmap,
    relationships: [],
    githubUrl: "https://github.com/negativexq/decision-sql",
  },
  {
    id: "ml-platform-infrastructure",
    slug: "ml-platform-infrastructure",
    cardImage: {
      src: "/projects/ml-platform-infrastructure/07-model-monitoring.png",
      alt: "ML Platform model monitoring report: feature drift per input and predictive quality for a credit-risk scorer",
      width: 1440,
      height: 1237,
    },
    order: 2,
    title: "ML Platform",
    seoTitle: "ML Platform: Scheduled Scoring, Lineage and Model Monitoring",
    metaDescription: "Self-hosted Kubernetes ML platform: scheduled batch inference, versioned data lineage, model monitoring and a Go gateway, verified in local acceptance runs.",
    category: "AI Infrastructure / Platform Engineering",
    status: "current",
    flagship: true,
    showCardProof: true,
    cardProof: {
      label: "Scheduled scoring and quality monitoring",
      value: "1M ROWS",
      scope: "Real NYC TLC data, local acceptance, 8 Oct 2026",
      qualifier: "One million February 2025 taxi trips scored through a scheduled Argo pipeline and matched to ground truth with 100% coverage.",
    },
    summary:
      "A self-hosted Kubernetes ML platform for scheduled scoring, versioned datasets, model monitoring and governed serving, backed by a PostgreSQL control plane and a separate Go inference gateway.",
    directAnswer:
      "ML Platform joins training, scheduled batch inference, immutable dataset versions, recorded lineage, model-quality reports and serving in one project-scoped workspace. A Python API and reconcilers persist intent in PostgreSQL; a separate Go gateway governs inference traffic. Local Kubernetes acceptance includes the CPU lifecycle and a million-row historical NYC TLC scoring/monitoring workflow.",
    whyItExists:
      "Training a model is only one step in operating it. Teams also need ownership, evaluation rules, release decisions, serving access and a way to recover interrupted infrastructure changes. This platform organizes those concerns around durable lifecycle intent and distinct control and data planes, extending the original Kubernetes inference foundation into a shared ML workspace.",
    heroMetrics: [
      { value: "1,000,000", label: "Trips scored and matched to labels", context: "NYC TLC, local historical-data replay, 8 Oct 2026", detail: "100% feedback coverage, zero unmatched rows." },
      { value: "18.95 s", label: "Scheduled scoring pipeline", context: "Single node, warm images, Argo overhead included", detail: "1 CPU / 1 GiB main container; separate monitoring Job took 28.17 s. One recorded execution, not sustained throughput." },
      { value: "200/200", label: "Function responses during rolling restart", context: "Go gateway, final-image acceptance, 7 Oct 2026", detail: "Real function requests with validated IDs and headers. Availability probes, not load-capacity measurement." },
      { value: "12/12", label: "Control-plane release checks", context: "Monitoring automation, local artifact, 8 Oct 2026", detail: "Migration 0030, dependency isolation, readiness recovery, SBOM and severity/secrets scans." },
    ],
    highlights: [
      { title: "A million-row lifecycle with recorded identities", description: "Real historical NYC TLC data passes through scheduled scoring, verified model/data artifacts, versioned prediction publication and independently checked quality metrics. Dataset-triggered monitoring resumes without duplicate execution after reconciler restart." },
      { title: "Durable intent and reconciliation", description: "The API commits lifecycle intent to PostgreSQL; reconcilers target external infrastructure and report observed state. Deterministic resource identities and idempotent application support recovery after interrupted work." },
      { title: "A project-scoped ML lifecycle", description: "Training jobs and pipeline DAGs lead to registered model versions, evaluation thresholds, candidate/champion promotion and immutable serving revisions, with identity and audit carried through each change." },
      { title: "A separate inference data plane", description: "The gateway governs predict, streaming chat and JSON function endpoints with scoped caller access, API keys, request/token limits and usage metering, independent of management traffic." },
      { title: "Release gates beyond readiness", description: "Canary decisions use the candidate revision's error rate, p95 latency and minimum traffic. A failed gate drives rollback; a running pod alone is not the release decision." },
    ],
    technologies: ["Python", "Go", "Kubernetes", "KServe", "FastAPI", "React", "TypeScript", "PostgreSQL", "SQLAlchemy", "Alembic", "Argo Workflows", "MLflow", "Knative", "vLLM", "Hugging Face", "Keycloak", "OpenTelemetry", "Prometheus", "Tempo", "Grafana", "Helm", "Argo CD", "Terraform", "MinIO", "k6"],
    concepts: ["Scheduling", "Immutable Execution Snapshots", "Dataset Lineage", "Batch Inference", "Model Monitoring", "Transactional Outbox", "ML Control Plane", "Asynchronous Reconciliation", "Project-Scoped Authorization", "OIDC", "Training Pipelines", "Model Evaluation and Promotion", "Immutable Deployment Revisions", "Canary Release Gates", "Inference Gateway", "Usage Metering", "GPU Quotas", "Hexagonal Architecture", "GitOps", "Fault Injection"],
    proofPoints: [
      { label: "Scheduled scoring and quality", value: "1,000,000 predictions, 100% label coverage", scope: "NYC TLC February 2025, single-node local replay, 8 October 2026", qualifier: "Independent pandas/sklearn checks agree with MAE 2.082 USD, RMSE 4.466 USD and R² 0.920." },
      { label: "Dataset-triggered monitoring", value: "Automatic report, restart without duplicate execution", scope: "Local acceptance revision 49, source a3202e3", qualifier: "Output version 3 triggered monitoring with 1,000,000 matched labels. The first dispatch exposed a missing runtime grant; the owner repaired it and committed provisioning now includes the grant. One platform intent per occurrence does not mean exactly-once external effects." },

      {
        label: "Foundation load test",
        value: "645,809 requests, 0% errors",
        scope: "Original inference foundation, local kind cluster",
        qualifier:
          "Saturated throughput 2,935 req/s at a saturated /predict p95 of 32.9 ms. Measured against this local cluster, not an estimate or a claim about production traffic.",
      },
      {
        label: "Autoscaling",
        value: "2 → 6 replicas in 71s",
        scope: "Original infrastructure, HPA on CPU, M10",
        qualifier:
          "Scale-down back to 2 replicas after load takes roughly 230s and is stepped rather than immediate, matching Kubernetes' conservative default scale-down behavior.",
      },
      {
        label: "Recovery timing",
        value: "12–15s pod, ~1.4s drift",
        scope: "M2 pod recovery, M4 GitOps reconciliation",
        qualifier:
          "A deleted pod has a replacement serving in 12–15s. Argo CD detects and self-heals configuration drift in about 1.4 seconds, independent of its own ~3 min Git poll cadence.",
      },
      {
        label: "Reproducibility",
        value: "11/11 acceptance in 901s",
        scope: "M11, destroyed cluster, images, build cache",
        qualifier:
          "make local-up then make local-test passed every check after a full teardown of the cluster, container images and build cache, proving the repository alone is sufficient with no manual step.",
      },
      {
        label: "Failure engineering",
        value: "8 faults injected against the live cluster",
        scope: "Not simulated, detection and recovery timed",
        qualifier:
          "Representative scenarios: pod crash (replacement in 12–15s), artifact-store outage (100% requests still 200 while unready, 0 restarts), config drift (self-heal ~1.4s), bad rollout (maxUnavailable: 0 keeps old replicas serving), node drain of a stateful pod (PostgreSQL/MinIO reschedule automatically).",
      },
      {
        label: "Security boundary",
        value: "NetworkPolicy deny verified by test",
        scope: "inference → PostgreSQL directly, M9",
        qualifier:
          "The default-deny NetworkPolicy's block on inference reaching PostgreSQL directly was confirmed against the running cluster rather than assumed from the policy file; Pod Security Standards: restricted is enforced cluster-wide.",
      },
    ],
    roadmap: emptyRoadmap,
    relationships: [
      {
        type: "related-to",
        targetProjectId: "modelops-control-plane",
        label: "Shared release control loop",
      },
    ],
    githubUrl: "https://github.com/negativexq/ml-platform-infrastructure",
  },
  {
    id: "agentic-sre",
    slug: "agentic-sre",
    cardImage: {
      src: "/projects/agentic-sre/incident-workspace-dark.png",
      alt: "Agentic SRE operator console: an incident workspace with the deterministic diagnosis and its evidence",
      width: 1440,
      height: 1357,
    },
    order: 4,
    title: "Agentic SRE",
    seoTitle: "Agentic SRE — Evidence-Driven Kubernetes Incident Investigation",
    metaDescription:
      "Kubernetes root cause analysis with a read-only Connector, deterministic causal engine and replayable evidence. True cause named in 27/27 held-out testbed runs.",
    category: "Agent Systems / AI Platform",
    status: "current",
    flagship: true,
    showCardProof: true,
    cardProof: {
      label: "Held-out testbed",
      value: "Cause named in 27/27 runs",
      scope: "HOLDOUT23, engine 2.17.0, 0 model calls",
      qualifier:
        "Nine fault variants, three fresh seeds each: 27/27 valid runs, the true cause and instance named in every run, zero false RESOLVED, zero false strong authority and the decoy never named.",
    },
    summary:
      "Evidence-driven Kubernetes incident investigation: an in-cluster read-only Connector, deterministic causal engine, replayable evidence and an interactive operator console.",
    directAnswer:
      "Agentic SRE is an evidence-driven Kubernetes incident investigation platform. An independently deployable in-cluster Connector holds customer credentials and dials out over gRPC/mTLS. The control plane journals observations in PostgreSQL, a bounded investigator gathers evidence, and deterministic rules verify causal hypotheses. Immutable diagnosis inputs support offline replay, while a React/TypeScript operator console connects causal paths, evidence, timeline and revision history. An optional LLM may select legal reads; it never owns the causal judgment.",
    whyItExists:
      "An incident root-cause tool becomes a trust problem the moment it can act on a cluster, hold its credentials or hand an operator an unverified answer. A plausible model guess is not a diagnosis, and a ranking's first place is not a cause. Agentic SRE keeps evidence acquisition and judgment separate, keeps credentials inside the customer cluster, records what each diagnosis could not see, and reports ambiguity as ambiguity — then measures correctness, abstention and safety as separate evidence against published ground truth, staged live faults and a testbed whose truth is recorded.",
    heroMetrics: [
      {
        value: "27/27",
        label: "Held-out runs with the cause named",
        context: "HOLDOUT23, engine 2.17.0",
        detail:
          "2026-10-13, nine variants across six fault families, three fresh seeds each, with the engine, manifests and acceptance criteria frozen before the run.",
      },
      {
        value: "0",
        label: "False RESOLVED diagnoses",
        context: "Same held-out set, 27 runs",
        detail:
          "Zero false strong authority, zero false elimination and the decoy never named. An execution witness was recorded in 24/27 runs.",
      },
      {
        value: "~1.2 s",
        label: "Median change-to-journal latency",
        context: "WATCH lab, 2026-09-30 / 10-01",
        detail:
          "105 changes in the WATCH + follow comparison; p90 1.9 s, down from a 21.5 s polling median.",
      },
      {
        value: "0 model calls",
        label: "Measured deterministic evaluation paths",
        context: "Every published measurement",
        detail:
          "Testbed, live suite and ITBench-Lite all ran on the deterministic policy. An LLM can only choose among legal reads; the causal judgment stays in code.",
      },
    ],
    highlights: [
      {
        title: "Evidence acquisition and causal judgment are separate",
        description:
          "The investigator selects bounded, validated read-only observations. Deterministic normalization, verification and resolution own the answer; an optional model cannot create evidence or decide the root cause.",
      },
      {
        title: "A Connector boundary you can deploy",
        description:
          "An in-cluster Connector holds customer credentials, uses read-only RBAC, and dials out over gRPC/mTLS. Preflight, one-time enrollment, certificate rotation, revocation and a Helm chart are implemented, and the console guides a cluster’s enrollment.",
      },
      {
        title: "Persisted evidence and an inspectable console",
        description:
          "PostgreSQL journals observations and diagnosis inputs. Offline replay checks manifests, provider-read tapes and digests. The React/TypeScript console renders recorded graph edges and scopes evidence through a shared selection.",
      },
      {
        title: "Authority requires execution and effect",
        description:
          "UID-aware identity, temporal boundaries, execution witnesses, service propagation, shared-evidence explanation and symptom coverage keep strong causal claims tied to observations. Open rivals and missing evidence preserve uncertainty.",
      },
      {
        title: "Held-out measurement against recorded truth",
        description:
          "HOLDOUT23 on engine 2.17.0 named the true cause and instance in 27/27 runs, with zero false RESOLVED, zero false strong authority and the decoy never named. Each held-out set is pre-registered and run once with the engine frozen.",
      },
      {
        title: "Published benchmark, scored exactly",
        description:
          "On ITBench-Lite, engine 2.17.0 scores 18/31 (58.1%) on exact root cause and 20/31 with evidence-backed causal equivalence. The frozen architecture reached 17/22 (77.3%) on TEST25 while it was blind, with zero model calls.",
      },
    ],
    technologies: [
      "Python",
      "Kubernetes",
      "LangGraph",
      "gRPC",
      "FastAPI",
      "mTLS",
      "Pydantic",
      "SQLAlchemy",
      "Alembic",
      "PostgreSQL",
      "Kind",
      "Prometheus",
      "Alertmanager",
      "Loki",
      "Tempo",
      "Chaos Mesh",
      "React",
      "TypeScript",
      "OpenTelemetry",
      "Docker",
      "Ruff",
      "Mypy",
      "pytest",
    ],
    concepts: [
      "Deterministic Root-Cause Analysis",
      "Investigator / Judge Separation",
      "Bounded Evidence Acquisition",
      "Read-Only Investigation",
      "Connector Trust Boundary",
      "Outbound mTLS Connectivity",
      "Watch-Driven Change Streams",
      "Explicit Stream Gaps",
      "Evidence Coverage Records",
      "Observation-Time Evidence Membership",
      "Typed Findings",
      "Causal Topology",
      "Observed Mechanism Authority",
      "Claim-Tier Leader Selection",
      "Hypothesis Rebuilding",
      "Diagnosis Replay",
      "Ground-Truth Evaluation",
      "Agreement vs Accuracy Separation",
      "Instrumented Testbed",
      "NO_DATA Neutrality",
      "Chaos Fault Injection",
      "Proposed-Not-Executed Remediation",
      "Observability",
    ],
    proofPoints: [
      {
        label: "Held-out instrumented testbed",
        value: "27/27 runs, cause named",
        scope: "HOLDOUT23, 2026-10-13, engine 2.17.0",
        qualifier:
          "Nine variants, three fresh seeds each, across six fault families. 27/27 valid, cause and instance named in every run, execution witness in 24/27, zero false RESOLVED, zero false strong authority, zero false elimination, decoy never named.",
      },
      {
        label: "Dependency rule on held-out runs",
        value: "11 answered, 0 wrong",
        scope: "HOLDOUT23, m21 §36",
        qualifier:
          "Each answer was checked against 19 to 32 candidate requests and every stored span of its run; no counted request touched the dependency before its terminal.",
      },
      {
        label: "ITBench-Lite exact root cause",
        value: "18/31 (58.1%)",
        scope: "Engine 2.17.0, all 35 scenarios, full-source path",
        qualifier:
          "Exact canonical match against published labels; 20/31 (64.5%) with evidence-backed causal equivalence. Zero model calls.",
      },
      {
        label: "TEST25, blind when frozen",
        value: "17/22 (77.3%)",
        scope: "Frozen architecture, full-source path, raw 17/25",
        qualifier:
          "Exact canonical label match on the held-out split; across all 35 scenarios the same architecture reached 26/31 (83.9%). VERIFIED predictions were correct 13/16.",
      },
      {
        label: "Live scenario suite",
        value: "25/25 expected outcomes",
        scope: "19 DEV, 6 HOLDOUT, staged faults on a running cluster",
        qualifier:
          "16/16 root-cause actors and 9/9 abstentions, zero fabricated RESOLVED and zero model calls.",
      },
      {
        label: "WATCH ingestion",
        value: "~1.2 s median, 1.9 s p90",
        scope: "Lab WATCH + follow, 105 changes, 2026-09-30 / 10-01",
        qualifier:
          "Source change to evidence journal, down from a 21.5 s / 27.1 s polling median and p90.",
      },
    ],
    roadmap: emptyRoadmap,
    relationships: [],
    githubUrl: "https://github.com/negativexq/agentic-sre",
  },
] satisfies readonly Project[];

// `order` is the single source of truth for presentation sequence, so array
// position and the field can never silently diverge.
export const projects: readonly Project[] = [...projectRecords].sort((left, right) => left.order - right.order);

export const flagshipProjects = projects.filter((project) => project.flagship);
export const supportingProjects = projects.filter((project) => !project.flagship);

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getProjectById(id: string) {
  return projects.find((project) => project.id === id);
}
