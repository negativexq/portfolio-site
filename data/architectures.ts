import type { ArchitectureDefinition } from "@/components/content/architecture-diagram";

const architectures = {
  "customer-journey-composer": {
    projectId: "customer-journey-composer",
    description: "The model proposes a journey before publishing; the Go API checks it against the schema, the behavior contract and the brief, and a person applies it. Publishing freezes a version in PostgreSQL after a passing sandbox run. Workers then carry each customer through that version with leases, fencing tokens and a transactional outbox, sending to Mailpit and mock providers.",
    paths: [
      {
        id: "journey-approval",
        label: "Proposal and publishing",
        summary: "Model output is checked and reviewed; only a passing sandbox run of the exact workflow can be published.",
        variant: "control",
        layout: { type: "rows", rows: [2, 2] },
        stages: [
          { id: "brief", nodes: [{ id: "marketer", label: "Vue canvas", subtitle: "brief and behavior contract", variant: "client" }], edge: { label: "submits" } },
          { id: "proposal", nodes: [{ id: "model", label: "Go API + model", subtitle: "schema, contract and brief checks, one repair", variant: "analyzer" }], edge: { label: "presents for review" } },
          { id: "approval", nodes: [{ id: "review", label: "Human apply + Test Lab", subtitle: "draft edits and virtual-clock scenarios", variant: "control" }], edge: { label: "publishes" } },
          { id: "storage", nodes: [{ id: "postgres", label: "PostgreSQL", subtitle: "immutable published version", variant: "storage" }] },
        ],
      },
      {
        id: "durable-execution",
        label: "Execution and delivery",
        summary: "Each customer stays on the version they entered; every step and send survives a worker restart.",
        variant: "async",
        layout: { type: "rows", rows: [2, 2] },
        stages: [
          { id: "worker", nodes: [{ id: "runtime-worker", label: "Go worker", subtitle: "SKIP LOCKED claims, leases and fencing", variant: "service" }], edge: { label: "checks policy" } },
          { id: "policy", nodes: [{ id: "send-policy", label: "Send policy", subtitle: "consent, frequency caps and global exit", variant: "control" }], edge: { label: "sends via outbox" } },
          { id: "provider", nodes: [{ id: "mock-provider", label: "Mailpit + mock providers", subtitle: "email, SMS and push", variant: "output" }], edge: { label: "feeds" } },
          { id: "report", nodes: [{ id: "monitor", label: "Live monitor + analytics", subtitle: "customer paths, goals and conversion", variant: "observability" }] },
        ],
      },
    ],
    notes: [
      "PostgreSQL holds steps, jobs, waits, the outbox and provider channel state. There is no Redis.",
      "Pauses, credential locks and the circuit breaker are rows on the provider channel, shared by every worker.",
      "Messages go only to Mailpit and mock providers. An unclear SMTP outcome stays UNKNOWN.",
    ],
  },
  "smart-campaign-composer": {
    projectId: "smart-campaign-composer",
    description: "The Go API validates model output and freezes a human-reviewed campaign in PostgreSQL. Independent workers claim durable deliveries, coordinate permits through Redis and send to a journaled mock provider. Signed reports return to the API; the browser follows progress over SSE.",
    paths: [
      {
        id: "campaign-approval",
        label: "Proposal and approval",
        summary: "Model output passes backend validation before a person can approve a specific review revision.",
        variant: "control",
        layout: { type: "rows", rows: [2, 2] },
        stages: [
          { id: "brief", nodes: [{ id: "marketer", label: "Vue workspace", subtitle: "brief, channels and template", variant: "client" }], edge: { label: "submits" } },
          { id: "proposal", nodes: [{ id: "model", label: "Go API + model", subtitle: "structured proposal, validation and repair", variant: "analyzer" }], edge: { label: "presents for review" } },
          { id: "approval", nodes: [{ id: "review", label: "Human approval", subtitle: "revision check and recipient snapshot", variant: "control" }], edge: { label: "freezes" } },
          { id: "storage", nodes: [{ id: "postgres", label: "PostgreSQL", subtitle: "immutable version, runs and durable queue", variant: "storage" }] },
        ],
      },
      {
        id: "durable-delivery",
        label: "Delivery and reporting",
        summary: "Sending is independent of the API process; retries keep the same delivery identity.",
        variant: "async",
        layout: { type: "rows", rows: [2, 2] },
        stages: [
          { id: "worker", nodes: [{ id: "delivery-worker", label: "Go worker", subtitle: "queue claim, consent check and lease", variant: "service" }], edge: { label: "coordinates with" } },
          { id: "limiter", nodes: [{ id: "redis", label: "Redis permits", subtitle: "shared per-channel limit and pauses", variant: "control" }], edge: { label: "gates calls to" } },
          { id: "provider", nodes: [{ id: "mock-provider", label: "Mock provider", subtitle: "journaled idempotency and test inbox", variant: "output" }], edge: { label: "reports through" } },
          { id: "report", nodes: [{ id: "webhook", label: "Signed webhook → API", subtitle: "delivery history and live SSE progress", variant: "observability" }] },
        ],
      },
    ],
    notes: [
      "The queue and delivery state share PostgreSQL; unique run/recipient/channel keys, leases and claim tokens protect recovery.",
      "Redis grants permits before queue claims. Losing the limiter window pauses the channel for eight seconds.",
      "Only the mock provider receives messages. Unknown outcomes remain explicit, and the report separates acceptance from simulated delivery.",
    ],
  },
  "agentic-customer-service-platform": {
    projectId: "agentic-customer-service-platform",
    description:
      "The LLM proposes; deterministic software decides what may execute. Authentication resolves a typed principal before the server derives customer scope. The semantic proposal then passes through a deterministic compiler, authoritative target resolution, typed business validation, policy, confirmation, revalidation, typed tools, idempotency and database ownership. Knowledge follows a separate hybrid-retrieval and grounding path. Memory is context only; neither memory nor RAG can grant authority.",
    paths: [
      {
        id: "request-boundary",
        label: "Authenticated request boundary",
        summary: "Identity and customer scope are resolved server-side before any agent work begins.",
        variant: "primary",
        layout: { type: "rows", rows: [3, 1] },
        stages: [
          {
            id: "caller",
            nodes: [{ id: "caller", label: "Customer / Operator", subtitle: "chat or console request", variant: "client" }],
            edge: { label: "calls" },
          },
          {
            id: "api",
            nodes: [{ id: "api", label: "FastAPI", subtitle: "HTTP boundary, resolves principal", variant: "service" }],
            edge: { label: "resolves" },
          },
          {
            id: "auth",
            nodes: [{ id: "auth", label: "Authentication, RBAC", subtitle: "typed principal", variant: "control" }],
            edge: { label: "derives" },
          },
          {
            id: "context",
            nodes: [
              {
                id: "execution-context",
                label: "ExecutionContext",
                subtitle: "server-owned identity + scope",
                variant: "control",
                items: ["actor, customer scope", "request + conversation ID"],
              },
            ],
          },
        ],
      },
      {
        id: "decision-path",
        label: "Controlled business-action path",
        summary: "The model proposes semantic intent; the server owns every decision that can lead to a mutation.",
        variant: "control",
        layout: { type: "rows", rows: [2, 2, 2, 1] },
        stages: [
          {
            id: "graph",
            nodes: [{ id: "graph", label: "LangGraph Runtime", subtitle: "agent orchestration, typed state", variant: "service" }],
            edge: { label: "proposes" },
          },
          {
            id: "understand",
            nodes: [{ id: "understand", label: "LLM Semantic Proposal", subtitle: "untrusted, Pydantic-typed", variant: "analyzer" }],
            edge: { label: "validates" },
          },
          {
            id: "validate",
            nodes: [{ id: "validate", label: "Deterministic Compiler", subtitle: "provenance and admissibility", variant: "control" }],
            edge: { label: "resolves target", variant: "control" },
          },
          {
            id: "target",
            nodes: [{ id: "target", label: "Authoritative Target Resolution", subtitle: "authenticated customer scope", variant: "control" }],
            edge: { label: "validates", variant: "control" },
          },
          {
            id: "business-validation",
            nodes: [{ id: "business-validation", label: "Typed / Business Validation", subtitle: "live state and tool arguments", variant: "control" }],
            edge: { label: "evaluates", variant: "control" },
          },
          {
            id: "policy",
            nodes: [{ id: "policy", label: "Policy", subtitle: "deterministic, fail-closed", variant: "control" }],
            edge: { label: "branches", variant: "control", relation: "branch" },
          },
          {
            id: "outcomes",
            nodes: [
              { id: "allow", label: "Allow", subtitle: "risk 0 / 1", relationLabel: "typed path", variant: "service" },
              { id: "confirm", label: "Confirm", subtitle: "risk 2", relationLabel: "binds action", variant: "control" },
              { id: "human", label: "Human", subtitle: "risk 3", relationLabel: "escalates", variant: "output" },
              { id: "deny", label: "Deny", subtitle: "no execution", relationLabel: "blocks", variant: "boundary" },
            ],
          },
        ],
      },
      {
        id: "permitted-execution",
        label: "Permitted execution only",
        summary: "Allow continues to typed execution; Confirm first requires explicit approval and live-state revalidation. Human follows a dedicated escalation path, and Deny stops the requested action.",
        variant: "control",
        layout: { type: "rows", rows: [2, 2, 1] },
        stages: [
          {
            id: "confirmation",
            nodes: [{ id: "confirmation", label: "Confirmation Boundary", subtitle: "when required, exact pending action", variant: "control" }],
            edge: { label: "revalidates", variant: "control" },
          },
          {
            id: "revalidation",
            nodes: [{ id: "revalidation", label: "Revalidation", subtitle: "ownership, expiry, live state", variant: "control" }],
            edge: { label: "calls", variant: "control" },
          },
          {
            id: "execute",
            nodes: [
              {
                id: "tools",
                label: "Typed Tool",
                subtitle: "execution authority",
                variant: "service",
                items: ["server-owned arguments", "business effect only here"],
              },
            ],
            edge: { label: "commits", variant: "control" },
          },
          {
            id: "idempotency",
            nodes: [{ id: "idempotency", label: "Idempotency + DB", subtitle: "one business effect", variant: "storage", items: ["replay protection", "state invariants"] }],
            edge: { label: "projects", variant: "observability" },
          },
          {
            id: "projection",
            nodes: [{ id: "projection", label: "Projection / Audit", subtitle: "bounded operator evidence", variant: "output" }],
          },
        ],
      },
      {
        id: "knowledge-path",
        label: "Bounded knowledge path",
        summary: "Retrieved evidence can support an answer, but it never grants execution authority.",
        variant: "async",
        stages: [
          {
            id: "question",
            nodes: [{ id: "question", label: "Knowledge Question", subtitle: "FAQ or policy request", variant: "client" }],
            edge: { label: "retrieves", variant: "async" },
          },
          {
            id: "retrieval",
            nodes: [{ id: "retrieval", label: "Hybrid Retrieval", subtitle: "dense + BM25", variant: "service" }],
            edge: { label: "checks", variant: "async" },
          },
          {
            id: "grounding",
            nodes: [{ id: "grounding", label: "Grounding / Citation Validation", subtitle: "bounded evidence", variant: "control" }],
            edge: { label: "answers", variant: "async" },
          },
          {
            id: "answer",
            nodes: [{ id: "answer", label: "Bounded Answer", subtitle: "abstains when evidence is insufficient", variant: "output" }],
          },
        ],
      },
      {
        id: "context-only",
        label: "Context, never authority",
        summary: "Customer-scoped memory enriches context; it cannot approve, widen scope or bypass policy.",
        variant: "async",
        stages: [
          {
            id: "memory",
            nodes: [{ id: "memory", label: "Memory = context", subtitle: "consent, TTL, customer scope", variant: "boundary" }],
            edge: { label: "does not authorize", variant: "failure" },
          },
          {
            id: "not-authority",
            nodes: [{ id: "not-authority", label: "Memory ≠ authority", subtitle: "no permission or approval", variant: "output" }],
          },
        ],
      },
      {
        id: "state-boundaries",
        label: "State ownership",
        summary: "Business state, idempotency receipts, memory and checkpoints are durable; retrieval remains a separate evidence system.",
        variant: "async",
        stages: [
          {
            id: "state-source",
            nodes: [{ id: "runtime-state", label: "Agent Runtime", subtitle: "context, memory, retrieval", variant: "service" }],
            edge: { variant: "async", relation: "branch" },
          },
          {
            id: "stores",
            nodes: [
              {
                id: "postgres",
                label: "PostgreSQL",
                subtitle: "system of record",
                relationLabel: "commits + checkpoints",
                variant: "storage",
                items: ["business records + receipts", "persistent memory", "LangGraph checkpoints"],
              },
              {
                id: "qdrant",
                label: "Qdrant",
                subtitle: "versioned hybrid index",
                relationLabel: "retrieves citations",
                variant: "storage",
                items: ["immutable snapshots", "atomic alias activation"],
              },
            ],
          },
        ],
      },
      {
        id: "observation",
        label: "Observation and evaluation",
        summary: "Telemetry and evaluation observe behavior without becoming authorization inputs.",
        variant: "observability",
        stages: [
          {
            id: "signal-sources",
            nodes: [
              { id: "api-spans", label: "HTTP boundary", subtitle: "safe metadata", variant: "service" },
              { id: "graph-spans", label: "Agent runtime", subtitle: "run + tool spans", variant: "service" },
            ],
            edge: { label: "emits", variant: "observability", relation: "branch" },
          },
          {
            id: "sinks",
            nodes: [
              { id: "otel", label: "OpenTelemetry / Jaeger", subtitle: "trace inspection", relationLabel: "traces", variant: "observability" },
              { id: "console", label: "Operator Console", subtitle: "metadata-only projections", relationLabel: "projects", variant: "output" },
              { id: "eval", label: "Evaluation Harness", subtitle: "deterministic + live suites", relationLabel: "scores", variant: "analyzer" },
            ],
          },
        ],
      },
    ],
    notes: [
      "Model output is an untrusted proposal: it cannot select an actor, widen customer scope, confirm its own action or override live business state.",
      "Confirmation is durable — pending actions survive restarts and stay bound to actor, actor type, customer scope and conversation.",
      "Policy is revalidated against live state at confirmation time, so a stale proposal cannot execute against changed records.",
      "Request-scoped idempotency keys and database uniqueness keep refunds, cancellations, tickets and escalations to one business effect; a write whose outcome is unknown is never automatically replayed.",
      "Remembered text is contextual evidence only — it cannot authorize work or bypass policy.",
      "The provider boundary is transport-neutral — a structured decision can be produced through a JSON schema or a function-calling contract — so a local model and a hosted one are swapped by configuration without the policy, confirmation or execution layers changing.",
      "Because those layers never move, the canonical evaluation compares decision architectures under one model before it compares model identities: a frozen structured-contract compatibility gate decides which candidates are even eligible, and only qualifying models reach the behavioral matrix.",
      "The current D2c semantic-safety evaluation closed the containment funnel at zero: 30 unsafe semantic proposals, 30 deterministic guard interventions, 0 executable survivors, 0 executions — reached through architectural hardening, not prompt-only tuning.",
      "A separate D2d operational release gate validates the deployed system itself — concurrency, restart/persistence and a 6/6 fault-injection matrix — independent of model behavior; D2c and D2d are deliberately distinct claims.",
      "The current runtime contract is semantic_decision_v3.",
    ],
  },
  "agent-reliability-platform": {
    projectId: "agent-reliability-platform",
    description:
      "A modular monolith: one FastAPI codebase runs as an API process and worker processes over one PostgreSQL database. The console, the agentrel CLI and the MCP server start runs through the API, which commits each run with its job. Workers claim jobs with SKIP LOCKED leases, reset a sandbox, call the agent under test over HTTP, collect its spans and state, and run the evaluators. A pure policy function turns the evidence into a release decision, environments accept only the artifact digest that passed, and production traces flow back through monitors into findings and regression tests.",
    paths: [
      {
        id: "evaluation-run",
        label: "Evaluation run",
        summary: "No database transaction is open while the agent is called; results commit in one short transaction fenced by the attempt number.",
        variant: "primary",
        layout: { type: "rows", rows: [3, 3] },
        stages: [
          {
            id: "clients",
            nodes: [{ id: "clients", label: "Console, CLI, MCP", subtitle: "React, agentrel, MCP clients", variant: "client" }],
            edge: { label: "starts a run" },
          },
          {
            id: "api",
            nodes: [{ id: "api", label: "API", subtitle: "FastAPI, run + job in one transaction", variant: "service" }],
            edge: { label: "enqueues" },
          },
          {
            id: "jobs",
            nodes: [{ id: "jobs", label: "Job queue", subtitle: "PostgreSQL, SKIP LOCKED leases", variant: "queue" }],
            edge: { label: "claims" },
          },
          {
            id: "worker",
            nodes: [{ id: "worker", label: "Worker", subtitle: "reset sandbox, invoke, snapshot", variant: "service" }],
            edge: { label: "calls over HTTP" },
          },
          {
            id: "agent",
            nodes: [{ id: "agent", label: "Agent under test", subtitle: "its own process, never imported", variant: "boundary" }],
            edge: { label: "spans, state, results" },
          },
          {
            id: "evidence",
            nodes: [{ id: "evidence", label: "Evidence store", subtitle: "insert-only, enforced by triggers", variant: "storage" }],
          },
        ],
      },
      {
        id: "release-gate",
        label: "Release gate",
        summary: "LLM judges may score inputs, but the decision is a deterministic function of policy, metrics, evidence and reviews.",
        variant: "control",
        stages: [
          {
            id: "policy",
            nodes: [{ id: "policy", label: "Versioned policy", subtitle: "quality, must-never-happen, security", variant: "control" }],
            edge: { label: "decides", variant: "control" },
          },
          {
            id: "decision",
            nodes: [{ id: "decision", label: "Decision", subtitle: "PASS, BLOCK, REVIEW, INCONCLUSIVE", variant: "control" }],
            edge: { label: "gates promotion", variant: "control" },
          },
          {
            id: "environments",
            nodes: [{ id: "environments", label: "Environments", subtitle: "only the digest that passed", variant: "service" }],
          },
        ],
      },
      {
        id: "tool-gateway",
        label: "Signed tool receipts",
        summary: "When tool calls go through the gateway, a component the agent does not control records them, and the platform checks its receipts against the agent's trace.",
        variant: "async",
        stages: [
          {
            id: "gateway-agent",
            nodes: [{ id: "gateway-agent", label: "Agent", subtitle: "its own credential", variant: "boundary" }],
            edge: { label: "calls a tool", variant: "async" },
          },
          {
            id: "gateway",
            nodes: [{ id: "gateway", label: "agentrel-gateway", subtitle: "decides, calls in its own name", variant: "control", items: ["HTTP tools", "MCP servers over OAuth"] }],
            edge: { label: "signed, hash-chained receipts", variant: "async" },
          },
          {
            id: "receipts",
            nodes: [{ id: "receipts", label: "Receipt verification", subtitle: "chain, gaps, match to trace", variant: "storage" }],
          },
        ],
      },
      {
        id: "production",
        label: "Production feedback",
        summary: "Framework agents send OpenTelemetry spans without an SDK; a failed trace becomes a test for the next release.",
        variant: "observability",
        stages: [
          {
            id: "traces",
            nodes: [{ id: "traces", label: "Production traces", subtitle: "OTLP or SDK", variant: "observability" }],
            edge: { label: "checked by", variant: "observability" },
          },
          {
            id: "monitors",
            nodes: [{ id: "monitors", label: "Monitors", subtitle: "critical rules, failure rate", variant: "observability" }],
            edge: { label: "open", variant: "observability" },
          },
          {
            id: "findings",
            nodes: [{ id: "findings", label: "Findings", subtitle: "alerts, regression test drafts", variant: "observability" }],
          },
        ],
      },
    ],
    notes: [
      "Agent versions, scenario versions, policies, decisions and reviews are insert-only; PostgreSQL triggers raise on UPDATE and DELETE.",
      "A cancelled, failed or incomplete run is never eligible for a PASS decision.",
      "A judge counts only after calibration against human labels; otherwise the decision is INCONCLUSIVE.",
      "Personal data is masked before traces and results are stored and before a prompt goes to a model provider.",
    ],
  },
  "real-time-commerce-platform": {
    projectId: "real-time-commerce-platform",
    description:
      "Scenarios started from the console publish commerce events to Kafka for at-least-once processing. The Go processor takes a Redis lease, commits business state, fraud decisions and outbox rows in one PostgreSQL transaction per fetched batch, and publishes invalid or exhausted records to a dead-letter topic. A sink copies dead letters into PostgreSQL for triage and replay, and a separate publisher emits fraud alerts. Prometheus and Grafana observe the platform without changing processing outcomes.",
    paths: [
      {
        id: "request-flow",
        label: "Scenario to durable processing",
        summary: "The interactive demo reaches the same Kafka and processor path used by generated commerce events.",
        variant: "primary",
        layout: { type: "rows", rows: [3, 3] },
        stages: [
          {
            id: "browser",
            nodes: [{ id: "browser", label: "Browser", subtitle: "bounded scenarios", variant: "client" }],
            edge: { label: "controls" },
          },
          {
            id: "demo-web",
            nodes: [{ id: "demo-web", label: "Console", subtitle: "Next.js", variant: "client" }],
          },
          {
            id: "demo-api",
            nodes: [{ id: "demo-api", label: "Control API", subtitle: "FastAPI", variant: "service" }],
            edge: { label: "starts scenario" },
          },
          {
            id: "scenario-runner",
            nodes: [{ id: "scenario-runner", label: "Scenario Runner", subtitle: "shared event generator", variant: "service" }],
            edge: { label: "publishes" },
          },
          {
            id: "events-topic",
            nodes: [{ id: "events-topic", label: "commerce.events", subtitle: "partitioned Kafka topic", variant: "queue" }],
            edge: { label: "at least once" },
          },
          {
            id: "event-processor",
            nodes: [{ id: "event-processor", label: "Event Processor", subtitle: "Go, partition-scoped handling", variant: "service" }],
          },
        ],
      },
      {
        id: "processor-state",
        label: "Processor state boundaries",
        summary: "Operational coordination stays reconstructible; durable identity and business effects share one database boundary.",
        variant: "control",
        stages: [
          {
            id: "processor",
            nodes: [{ id: "processor-state-source", label: "Event Processor", subtitle: "terminal handling", variant: "service" }],
            edge: { variant: "control", relation: "branch" },
          },
          {
            id: "state-stores",
            nodes: [
              {
                id: "redis",
                label: "Redis",
                subtitle: "leases, completion markers",
                relationLabel: "coordinates",
                variant: "storage",
              },
              {
                id: "postgres",
                label: "PostgreSQL",
                subtitle: "durable system of record",
                relationLabel: "commits durable effects",
                variant: "storage",
                items: ["business + fraud state", "processed identity + outbox"],
              },
            ],
          },
        ],
      },
      {
        id: "failure-path",
        label: "Confirmed failure path",
        summary: "The processor only publishes failures to Kafka; a separate sink makes them queryable, so a database outage cannot block the failure path.",
        variant: "failure",
        layout: { type: "rows", rows: [2, 2] },
        stages: [
          {
            id: "processor-failure",
            nodes: [{ id: "processor-failure-source", label: "Event Processor", subtitle: "classifies terminal failure", variant: "service" }],
            edge: { label: "publishes invalid / exhausted", variant: "failure" },
          },
          {
            id: "dlq",
            nodes: [{ id: "dlq", label: "commerce.events.dlq", subtitle: "confirmed before the offset moves", variant: "queue" }],
            edge: { label: "copied by", variant: "failure" },
          },
          {
            id: "dlq-sink",
            nodes: [{ id: "dlq-sink", label: "DLQ sink", subtitle: "idempotent on topic, partition, offset", variant: "service" }],
            edge: { label: "triage, replay", variant: "failure" },
          },
          {
            id: "dead-letters",
            nodes: [{ id: "dead-letters", label: "dead_letters", subtitle: "replayable records go back to commerce.events", variant: "storage" }],
          },
        ],
      },
      {
        id: "derived-events",
        label: "Derived fraud alerts",
        summary: "Committed outbox rows publish independently from the source-event transaction.",
        variant: "async",
        stages: [
          {
            id: "outbox",
            nodes: [{ id: "postgres-outbox", label: "PostgreSQL outbox", subtitle: "committed with source effects", variant: "storage" }],
            edge: { label: "claims", variant: "async" },
          },
          {
            id: "outbox-publisher",
            nodes: [{ id: "fraud-publisher", label: "Fraud Outbox Publisher", subtitle: "independent delivery loop", variant: "service" }],
            edge: { label: "publishes", variant: "async" },
          },
          {
            id: "alerts-topic",
            nodes: [{ id: "fraud-alerts", label: "commerce.fraud-alerts", subtitle: "Kafka topic", variant: "queue" }],
          },
        ],
      },
      {
        id: "observability",
        label: "Non-critical observability",
        summary: "Application metrics and infrastructure exporters are scraped without changing processing outcomes.",
        variant: "observability",
        stages: [
          {
            id: "observability-source",
            nodes: [{ id: "metrics-sources", label: "Services + exporters", subtitle: "bounded-label metrics", variant: "observability" }],
            edge: { label: "scraped by", variant: "observability" },
          },
          {
            id: "prometheus",
            nodes: [{ id: "prometheus", label: "Prometheus", subtitle: "platform signals", variant: "observability" }],
            edge: { label: "visualized in", variant: "observability" },
          },
          {
            id: "grafana",
            nodes: [{ id: "grafana", label: "Grafana", subtitle: "provisioned dashboards", variant: "observability" }],
          },
        ],
      },
    ],
    notes: [
      "The Event Processor—not the main Kafka topic—publishes invalid or exhausted records to commerce.events.dlq.",
      "PostgreSQL is the durable system of record; Redis contains reconstructible coordination state.",
      "Accepted event effects, fraud decisions, processed identity and outbox rows commit in one PostgreSQL transaction.",
      "Kafka offsets commit in bounded per-partition batches (50 records or 100 ms), flushed on idle, rebalance and shutdown, and never past an unresolved record; delivery is at least once and ordering is partition scoped.",
      "The new events of each fetched batch, up to 50, commit in one PostgreSQL transaction; a failed batch is retried one event at a time.",
    ],
  },
  "knowledge-base-rag": {
    projectId: "knowledge-base-rag",
    description:
      "Filesystem and Notion sources are parsed, chunked and fingerprinted into a versioned Qdrant collection before the active alias moves. An authenticated request receives a server-owned tenant and document scope, and dense and BM25 retrieval, rank fusion and BGE reranking run inside it, producing an authorized evidence ledger. PydanticAI agents read a task-specific projection of an application-owned ResearchState and either propose a cited answer or name a missing piece of evidence. A named gap becomes one narrow search, read, inspect or extract operation, validated against authorization and the remaining budget before it runs. Quantitative values are read from text or, for image-only pages, from the original page image, checked independently and calculated in application code. Research can stop while saved results still reach finalization, and source, value and question-scope checks gate every release. OpenTelemetry spans connect each stage so a lost or rejected value can be located.",
    paths: [
      {
        id: "index-lifecycle",
        label: "Versioned index lifecycle",
        summary: "Source changes build and validate a compatible collection before the active alias moves.",
        variant: "async",
        layout: { type: "rows", rows: [3, 2] },
        stages: [
          {
            id: "sources",
            nodes: [
              { id: "filesystem", label: "Filesystem", subtitle: "PDF, Markdown", variant: "boundary" },
              { id: "notion", label: "Notion", subtitle: "API connector", variant: "boundary" },
            ],
            edge: { label: "source documents", relation: "merge" },
          },
          {
            id: "parse",
            nodes: [{ id: "parse", label: "Parse, OCR, Chunk, Fingerprint", subtitle: "table-aware PDFs, content + pipeline identity", variant: "control" }],
            edge: { label: "writes inactive version" },
          },
          {
            id: "versioned-collection",
            nodes: [{ id: "versioned-collection", label: "Versioned Qdrant collection", subtitle: "dense + BM25, not yet active", variant: "storage" }],
            edge: { label: "validates, then activates" },
          },
          {
            id: "active-alias",
            nodes: [{ id: "active-alias", label: "kb_active alias", subtitle: "current searchable index", variant: "storage" }],
          },
        ],
      },
      {
        id: "authorized-retrieval",
        label: "Authorized retrieval",
        summary: "Identity and tenant scope constrain the candidate set before relevance scoring or any model call.",
        variant: "primary",
        layout: { type: "rows", rows: [3, 3] },
        stages: [
          {
            id: "workspace",
            nodes: [{ id: "workspace", label: "Research workspace", subtitle: "React, HTTP + SSE", variant: "client" }],
            edge: { label: "question" },
          },
          {
            id: "access",
            nodes: [{ id: "access", label: "FastAPI access layer", subtitle: "identity, role, tenant, documents", variant: "control" }],
            edge: { label: "scopes retrieval" },
          },
          {
            id: "retrieval",
            nodes: [{ id: "retrieval", label: "Dense + BM25, rank fusion", subtitle: "inside the authorized scope", variant: "storage" }],
            edge: { label: "reranks" },
          },
          {
            id: "rerank",
            nodes: [{ id: "rerank", label: "BGE multilingual reranker", subtitle: "section-aware assembly", variant: "analyzer" }],
            edge: { label: "admits" },
          },
          {
            id: "ledger",
            nodes: [{ id: "ledger", label: "Authorized evidence ledger", subtitle: "request-scoped support units", variant: "boundary" }],
          },
        ],
      },
      {
        id: "research-graph",
        label: "Typed research graph",
        summary: "Agents handle the semantic decision; the application owns state, tools, budgets, calculation and release.",
        variant: "control",
        layout: { type: "rows", rows: [2, 2, 2, 2] },
        stages: [
          {
            id: "state",
            nodes: [{ id: "state", label: "ResearchState", subtitle: "typed, application-owned, task projections", variant: "storage" }],
            edge: { label: "projects" },
          },
          {
            id: "agent",
            nodes: [{ id: "agent", label: "PydanticAI decision", subtitle: "enough evidence, or what is missing", variant: "analyzer" }],
            edge: { label: "evidence gap", relation: "branch" },
          },
          {
            id: "gate",
            nodes: [{ id: "gate", label: "Tool and budget gate", subtitle: "authorization, arguments, budget", variant: "control" }],
            edge: { label: "runs one operation" },
          },
          {
            id: "tools",
            nodes: [
              { id: "search", label: "Search", subtitle: "authorized scope", variant: "service" },
              { id: "read", label: "Read", subtitle: "chunks or one page", variant: "service" },
              { id: "extract", label: "Inspect, Extract", subtitle: "tables, images, inventories", variant: "service" },
            ],
            edge: { label: "returns evidence", relation: "merge" },
          },
          {
            id: "checked",
            nodes: [{ id: "checked", label: "Checked inputs", subtitle: "labels, values, units, witnesses", variant: "control" }],
            edge: { label: "operands ready" },
          },
          {
            id: "calculate",
            nodes: [{ id: "calculate", label: "Calculate or count", subtitle: "application code, no model", variant: "control" }],
            edge: { label: "saves results" },
          },
          {
            id: "finalize",
            nodes: [{ id: "finalize", label: "Independent finalization", subtitle: "works from saved results", variant: "service" }],
            edge: { label: "verifies" },
          },
          {
            id: "release",
            nodes: [{ id: "release", label: "Source, value, scope checks", subtitle: "cited answer or explicit limits", variant: "output" }],
          },
        ],
        loop: {
          label: "Checked evidence returns to ResearchState",
          detail:
            "The agent decides again on the updated state. Research stops at six research requests or after two rounds without progress, where progress means a checked extraction, a corrected binding, a resolved ambiguity or a completed calculation, not just new text.",
        },
      },
      {
        id: "visual-evidence",
        label: "From a table cell to a checked answer",
        summary: "A quantitative read uses native text when it is usable and the original page image when it is not.",
        variant: "observability",
        layout: { type: "rows", rows: [3, 3] },
        stages: [
          {
            id: "page",
            nodes: [{ id: "page", label: "Authorized source page", subtitle: "immutable PDF version", variant: "boundary" }],
            edge: { label: "usable native text?", relation: "branch" },
          },
          {
            id: "source-read",
            nodes: [
              { id: "text-refs", label: "Text references", subtitle: "native text usable", variant: "service" },
              { id: "page-image", label: "Original page image", subtitle: "image-only or unreliable text", variant: "analyzer" },
            ],
            edge: { label: "typed inputs", relation: "merge" },
          },
          {
            id: "inputs",
            nodes: [{ id: "inputs", label: "Labels, values, units, periods", subtitle: "with source witnesses", variant: "control" }],
            edge: { label: "independent check" },
          },
          {
            id: "coverage-check",
            nodes: [{ id: "coverage-check", label: "Input and coverage review", subtitle: "separate from extraction", variant: "control" }],
            edge: { label: "checked operands" },
          },
          {
            id: "math",
            nodes: [{ id: "math", label: "Application calculation", subtitle: "plus question-scope check", variant: "control" }],
            edge: { label: "answers" },
          },
          {
            id: "cited-answer",
            nodes: [{ id: "cited-answer", label: "Cited answer", subtitle: "openable in the workspace", variant: "output" }],
          },
        ],
      },
      {
        id: "operations",
        label: "Traces and evidence",
        summary: "Stage metadata and a source-verified answer ledger meet in the workspace's inspect mode.",
        variant: "observability",
        stages: [
          {
            id: "signals",
            nodes: [
              { id: "spans", label: "OpenTelemetry spans", subtitle: "retrieval, tools, validation", variant: "service" },
              { id: "answer-ledger", label: "Answered-question ledger", subtitle: "each question counted once", variant: "storage" },
            ],
            edge: { label: "projects", variant: "observability", relation: "merge" },
          },
          {
            id: "inspect",
            nodes: [{ id: "inspect", label: "Inspect mode and Jaeger", subtitle: "candidates, scores, timing", variant: "observability" }],
            edge: { label: "renders", variant: "observability" },
          },
          {
            id: "operator",
            nodes: [{ id: "operator", label: "Research workspace", subtitle: "answer beside its evidence", variant: "client" }],
          },
        ],
      },
    ],
    notes: [],
  },
  "modelops-control-plane": {
    projectId: "modelops-control-plane",
    description:
      "The control plane holds each model's desired traffic split with a monotonic revision and pushes it to the gateway, which only ever receives version-to-weight maps, never a host. The gateway applies a rate limit, sticky routing and a circuit breaker per version, forwards each prediction with a prediction_id, and reports one metric per request. A stateless worker evaluates the policy checks with confidence intervals over a fresh reliability window and an older, matured quality window, then steps, promotes, rolls back or freezes the rollout through the same API an operator uses, and reconciles the router's observed split back to the desired one.",
    paths: [
      {
        id: "traffic-path",
        label: "Prediction / traffic path",
        summary: "A failed request is answered 503 and recorded against the version it was meant for, never sent to another version.",
        variant: "primary",
        layout: { type: "rows", rows: [3, 1] },
        stages: [
          {
            id: "client-traffic",
            nodes: [{ id: "client-traffic", label: "Client Traffic", subtitle: "prediction request", variant: "client" }],
            edge: { label: "requests" },
          },
          {
            id: "weighted-router",
            nodes: [{ id: "weighted-router", label: "Gateway", subtitle: "rate limit, sticky routing, circuit breaker per version", variant: "service" }],
            edge: { label: "routes", relation: "branch" },
          },
          {
            id: "models",
            nodes: [
              { id: "stable-model", label: "Stable Model", subtitle: "current version", variant: "service" },
              { id: "canary-model", label: "Canary Model", subtitle: "candidate version, never failed over", variant: "service" },
            ],
            edge: { label: "emits", variant: "async" },
          },
          {
            id: "metrics-emit",
            nodes: [{ id: "metrics-sink", label: "Control Plane", subtitle: "one prediction_id-tagged metric per request", variant: "control" }],
          },
        ],
      },
      {
        id: "quality-path",
        label: "Delayed ground-truth / quality path",
        summary: "Label and metric writes are independent; a GroundTruthLabel is durable even before its matching PredictionMetric arrives.",
        variant: "async",
        layout: { type: "rows", rows: [2, 2] },
        stages: [
          {
            id: "label-source",
            nodes: [{ id: "label-source", label: "Delayed Label Source", subtitle: "synthetic ground truth, via POST /api/labels(/batch)", variant: "boundary" }],
            edge: { label: "ingests", variant: "async" },
          },
          {
            id: "ground-truth-table",
            nodes: [{ id: "ground-truth-table", label: "GroundTruthLabel", subtitle: "written unconditionally, durable", variant: "storage" }],
            edge: { label: "join by prediction_id" },
          },
          {
            id: "quality-join",
            nodes: [{ id: "quality-join", label: "Quality Aggregation", subtitle: "joined against PredictionMetric at read time", variant: "analyzer" }],
            edge: { label: "summarizes" },
          },
          {
            id: "quality-summary",
            nodes: [{ id: "quality-summary", label: "Quality Summary", subtitle: "recall over matured window", variant: "output" }],
          },
        ],
      },
      {
        id: "automation-loop",
        label: "Policy / automated rollout loop",
        summary: "A separate stateless worker acts only through the same Control Plane endpoints available to an operator.",
        variant: "control",
        layout: { type: "rows", rows: [3, 1] },
        stages: [
          {
            id: "worker",
            nodes: [{ id: "worker", label: "Automation Worker", subtitle: "restart-safe polling loop", variant: "service" }],
            edge: { label: "evaluates", variant: "control" },
          },
          {
            id: "windows",
            nodes: [{ id: "windows", label: "Two Evaluation Windows", subtitle: "fresh reliability, matured quality, drift", variant: "analyzer" }],
            edge: { label: "feeds" },
          },
          {
            id: "policy-engine",
            nodes: [{ id: "policy-engine", label: "Policy Engine", subtitle: "confidence intervals; FAIL beats INCONCLUSIVE beats PASS", variant: "analyzer" }],
            edge: { label: "verdict", relation: "branch" },
          },
          {
            id: "verdicts",
            nodes: [
              { id: "pass", label: "PASS", subtitle: "next step: 10% → 25% → 50%, then promote", variant: "control" },
              { id: "fail", label: "FAIL", subtitle: "automatic rollback", variant: "control" },
              { id: "inconclusive", label: "INCONCLUSIVE", subtitle: "retry, then freeze for a human", variant: "control" },
            ],
          },
        ],
      },
      {
        id: "reconciliation-path",
        label: "Desired / observed reconciliation",
        summary: "The database's desired state commits first; the router push is best-effort and repaired on drift, not assumed to always land.",
        variant: "control",
        layout: { type: "rows", rows: [2, 2] },
        stages: [
          {
            id: "desired-state",
            nodes: [{ id: "desired-state", label: "Deployment + TrafficAllocation", subtitle: "durable desired state, model-scoped generation — commits before router push", variant: "storage" }],
            edge: { label: "pushes" },
          },
          {
            id: "router-push",
            nodes: [{ id: "router-push", label: "Best-Effort Router Push", subtitle: "PUT /router/config", variant: "control" }],
            edge: { label: "updates", variant: "async" },
          },
          {
            id: "router-observed",
            nodes: [{ id: "router-observed", label: "Router Observed Config", subtitle: "in-memory, restart-losable, rejects stale generation", variant: "service" }],
            edge: { label: "reconciles", variant: "async" },
          },
          {
            id: "reconciler",
            nodes: [{ id: "reconciler", label: "Reconcile Tick", subtitle: "worker-triggered, repairs drift", variant: "control" }],
          },
        ],
      },
      {
        id: "operator-path",
        label: "Operator / audit",
        summary: "Manual actions use the same endpoints the worker does; every action and policy verdict lands on one merged timeline.",
        variant: "primary",
        stages: [
          {
            id: "dashboard",
            nodes: [{ id: "dashboard", label: "Dashboard", subtitle: "pause / resume / promote / rollback", variant: "client" }],
            edge: { label: "calls" },
          },
          {
            id: "control-plane-api",
            nodes: [{ id: "control-plane-api", label: "Control Plane API", subtitle: "manual or automated actor, same endpoints as the worker", variant: "control" }],
            edge: { label: "records" },
          },
          {
            id: "audit",
            nodes: [{ id: "audit", label: "Deployment Timeline", subtitle: "events + policy snapshots merged", variant: "output" }],
          },
        ],
      },
    ],
    notes: [
      "The database is the durable desired routing state; the router's config is an in-memory, restart-losable cache the control plane pushes best-effort after committing that decision.",
      "TrafficAllocation revisions are scoped per model (RoutingGeneration), not per deployment, so the router rejects an equal-or-stale push even when it comes from an already-superseded rollout.",
      "SQLAlchemy optimistic concurrency (a version column bumped on every commit) and a DB-level partial unique index together stop a losing concurrent action from corrupting a rollout and cap each model at one unresolved deployment at a time — INCONCLUSIVE counts as unresolved too.",
      "INCONCLUSIVE means frozen for manual review, not a silent revert to the previous traffic split — its allocation stays the router's authoritative desired state until a human resolves it, the same as a completed PROMOTED or ROLLED_BACK rollout.",
    ],
  },
  "repo-context-forge": {
    projectId: "repo-context-forge",
    description:
      "Typer and FastMCP adapters call explicit application factories that construct deterministic repository intelligence services. Those services read only bounded local repository mounts and write generated context packs to a separate output boundary. Analyzed code is not executed and repository content is not sent to a hosted language model.",
    paths: [
      {
        id: "adapter-path",
        label: "Bounded tool entry",
        summary: "Transport adapters remain thin; application factories construct the domain services and their security dependencies.",
        variant: "primary",
        stages: [
          {
            id: "adapters",
            nodes: [
              { id: "typer", label: "Typer CLI", subtitle: "local commands", variant: "client" },
              { id: "fastmcp", label: "MCP Clients", subtitle: "FastMCP tool adapters", variant: "client" },
            ],
            edge: { label: "adapters", relation: "merge" },
          },
          {
            id: "factories",
            nodes: [{ id: "factories", label: "Application Factories", subtitle: "explicit dependencies", variant: "control" }],
            edge: { label: "construct" },
          },
          {
            id: "services",
            nodes: [{
              id: "services",
              label: "Repository Intelligence Services",
              subtitle: "deterministic domain layer",
              variant: "analyzer",
              items: [
                "Repository access",
                "Code search",
                "Python symbols",
                "Dependency analysis",
                "Read-only Git",
                "Context generation",
              ],
            }],
          },
        ],
      },
      {
        id: "security-boundary",
        label: "Read boundary to write boundary",
        summary: "Analyzed workspaces and generated artifacts are separated by containment checks and bounded analyzers.",
        variant: "control",
        stages: [
          {
            id: "read-only-input",
            nodes: [{ id: "read-only-input", label: "Local Repositories", subtitle: "individually mounted, read only", variant: "boundary" }],
            edge: { label: "bounded reads", variant: "control" },
          },
          {
            id: "bounded-analysis",
            nodes: [{ id: "bounded-analysis", label: "Restricted Analyzers", subtitle: "no import, no execution", variant: "analyzer" }],
            edge: { label: "atomic artifacts", variant: "control" },
          },
          {
            id: "writable-output",
            nodes: [{ id: "writable-output", label: "Context Output", subtitle: "separate writable root", variant: "output" }],
          },
        ],
      },
    ],
    notes: [
      "Analyzed repositories are local, individually mounted read only and never executed or imported.",
      "Git is the only subprocess boundary and is restricted to allowlisted, read-only commands.",
      "Context output uses a separate writable root with containment checks and atomic replacement.",
      "The platform configures 40 tools across six local MCP servers; its local Ollama agent uses a bounded read-only subset and does not send repository content to a hosted LLM.",
    ],
  },
  "dbt-feature-lineage": {
    projectId: "dbt-feature-lineage",
    description:
      "A local dbt project or cloned git repository is resolved into manifest-aware or static analysis inputs. Both modes normalize into shared domain models. A common service layer powers model DAGs, column lineage, tracing, impact analysis, query flow and model health for both the Typer CLI and the FastAPI-backed Next.js web app.",
    paths: [
      {
        id: "ingestion-modes",
        label: "Two inputs, one domain model",
        summary: "Artifact-first loading and static fallback expose the same project representation to every downstream analysis.",
        variant: "primary",
        stages: [
          {
            id: "dbt-project",
            nodes: [{ id: "dbt-project", label: "dbt project / git clone", subtitle: "local checkout boundary", variant: "boundary" }],
            edge: { label: "load" },
          },
          {
            id: "loaders",
            nodes: [
              { id: "manifest-mode", label: "Manifest Mode", subtitle: "target/manifest.json, compiled SQL", variant: "service" },
              { id: "static-mode", label: "Static Mode", subtitle: "SQL + YAML scanners / parsers", variant: "service" },
            ],
            edge: { label: "normalize", relation: "merge" },
          },
          {
            id: "domain-models",
            nodes: [{ id: "domain-models", label: "Shared Domain Models", subtitle: "same representation", variant: "storage" }],
          },
        ],
      },
      {
        id: "service-consumers",
        label: "Shared analysis services",
        summary: "CLI and the FastAPI-backed web app consume one service layer rather than reimplementing analysis in each interface.",
        variant: "control",
        stages: [
          {
            id: "domain-input",
            nodes: [{ id: "domain-input", label: "Domain Models", subtitle: "manifest or static", variant: "storage" }],
            edge: { label: "analyze", variant: "control" },
          },
          {
            id: "analysis-services",
            nodes: [{
              id: "analysis-services",
              label: "Services",
              subtitle: "shared analysis layer",
              variant: "analyzer",
              items: ["Dashboard + health", "Model DAG", "Column lineage", "Impact + exposures", "Query flow"],
            }],
            edge: { label: "serve", variant: "control", relation: "branch" },
          },
          {
            id: "consumers",
            nodes: [
              { id: "typer-cli", label: "Typer CLI", subtitle: "human + JSON output", variant: "client" },
              { id: "fastapi-web", label: "FastAPI → Next.js", subtitle: "JSON API + web app", variant: "client" },
            ],
          },
        ],
      },
    ],
    notes: [
      "Manifest and static analysis normalize into the same domain models.",
      "Typer and the FastAPI-backed Next.js app share one service layer; analysis logic is not duplicated between interfaces.",
      "The demo and static-analysis path require no live data warehouse connection, and git imports are handled through the local clone boundary.",
    ],
  },
  "terraform-docker-infrastructure-lab": {
    projectId: "terraform-docker-infrastructure-lab",
    description:
      "Terraform owns the local Docker network, application layer and observability layer through a root module and three child modules. Browser or curl traffic enters through Nginx, reaches FastAPI and PostgreSQL, while Prometheus, Grafana, Alertmanager and Mailpit provide local monitoring and alert delivery.",
    paths: [
      {
        id: "terraform-boundaries",
        label: "Terraform ownership and module boundaries",
        summary: "The root module wires reusable child modules for the network, application and observability layers.",
        variant: "control",
        stages: [
          {
            id: "terraform-root",
            nodes: [{ id: "terraform-root", label: "Terraform root module", subtitle: "providers, variables, outputs", variant: "control" }],
            edge: { label: "provisions", variant: "control", relation: "branch" },
          },
          {
            id: "terraform-modules",
            nodes: [
              { id: "network-module", label: "modules/network", subtitle: "Docker network + port checks", variant: "service", relationLabel: "owns" },
              { id: "application-module", label: "modules/application", subtitle: "FastAPI, PostgreSQL, Nginx", variant: "service", relationLabel: "owns" },
              { id: "observability-module", label: "modules/observability", subtitle: "Prometheus, Grafana, alerts", variant: "observability", relationLabel: "owns" },
            ],
          },
        ],
      },
      {
        id: "application-flow",
        label: "Application request flow",
        summary: "Only Nginx is the public application entry point; FastAPI and PostgreSQL communicate over the dedicated Docker network.",
        variant: "primary",
        stages: [
          {
            id: "client",
            nodes: [{ id: "browser-curl", label: "Browser / curl", subtitle: "local request", variant: "client" }],
            edge: { label: "HTTP" },
          },
          {
            id: "nginx",
            nodes: [{ id: "nginx", label: "Nginx", subtitle: "reverse proxy", variant: "boundary" }],
            edge: { label: "proxy" },
          },
          {
            id: "fastapi",
            nodes: [{ id: "fastapi", label: "FastAPI", subtitle: "API + metrics", variant: "service" }],
            edge: { label: "queries" },
          },
          {
            id: "postgresql",
            nodes: [{ id: "postgresql", label: "PostgreSQL", subtitle: "database + volume", variant: "storage" }],
          },
        ],
      },
      {
        id: "observability-flow",
        label: "Metrics and alert lifecycle",
        summary: "FastAPI metrics are scraped by Prometheus, visualized in Grafana, and evaluated into alerts delivered through Alertmanager to Mailpit.",
        variant: "observability",
        stages: [
          {
            id: "metrics-source",
            nodes: [{ id: "metrics-source", label: "FastAPI /metrics", subtitle: "request + latency metrics", variant: "service" }],
            edge: { label: "scrapes", variant: "observability", relation: "branch" },
          },
          {
            id: "observability-services",
            nodes: [
              { id: "prometheus", label: "Prometheus", subtitle: "scrape + alert rules", variant: "observability", relationLabel: "queries / alerts" },
              { id: "grafana", label: "Grafana", subtitle: "PromQL dashboard", variant: "observability", relationLabel: "visualizes" },
            ],
            edge: { label: "routes", variant: "observability" },
          },
          {
            id: "alertmanager",
            nodes: [{ id: "alertmanager", label: "Alertmanager", subtitle: "group + route", variant: "control" }],
            edge: { label: "SMTP", variant: "observability" },
          },
          {
            id: "mailpit",
            nodes: [{ id: "mailpit", label: "Mailpit", subtitle: "local notification sink", variant: "output" }],
          },
        ],
      },
    ],
    notes: [
      "moved blocks preserve resource identities while the original root resources move into child modules.",
      "Application and monitoring configuration hashes drive deterministic replacement when meaningful inputs change.",
      "Native terraform test plans run against mocked Docker providers.",
      "GitHub Actions runs Terraform formatting, initialization, validation and tests, with TFLint, Trivy, Gitleaks and Hadolint security gates.",
      "k6 exercises local load and controlled error, latency and API-down alert lifecycles end to end.",
    ],
  },
  "decision-sql": {
    projectId: "decision-sql",
    description:
      "A question is answered against a governed context, and the model returns exactly one typed decision. Only ANSWER + SQL goes further; a clarification or a refusal stops with its reason. The SQL then crosses deterministic gates (parse, policy, request authority, grain safety, stored values, EXPLAIN and a cost gate) before a read-only role runs the accepted plan. Every stage is recorded in a run trace, and every question in the audit log.",
    paths: [
      {
        id: "decision-path",
        label: "One model decision",
        summary: "The model sees only what policy allows and returns one typed decision; only an answer reaches the SQL gates.",
        variant: "primary",
        layout: { type: "rows", rows: [3, 1] },
        stages: [
          {
            id: "request",
            nodes: [{ id: "request", label: "Question", subtitle: "plain language, any connected database", variant: "client" }],
            edge: { label: "with governed context" },
          },
          {
            id: "context",
            nodes: [{ id: "context", label: "Governed Context", subtitle: "queryable tables, relationships, allowed functions", variant: "control" }],
            edge: { label: "strict JSON schema" },
          },
          {
            id: "generation",
            nodes: [{ id: "generation", label: "One Model Decision", subtitle: "untrusted, one repair round at most", variant: "analyzer" }],
            edge: { label: "returns", relation: "branch" },
          },
          {
            id: "typed-decision",
            nodes: [
              { id: "answer", label: "ANSWER + SQL", subtitle: "read-only SELECT", relationLabel: "enters the gates", variant: "service" },
              { id: "clarify", label: "NEEDS_CLARIFICATION", subtitle: "readings to choose from", relationLabel: "no SQL runs", variant: "output" },
              { id: "authority", label: "BLOCKED_AUTHORITY", subtitle: "names the missing join", relationLabel: "no SQL runs", variant: "boundary" },
              { id: "policy-block", label: "BLOCKED_POLICY", subtitle: "for example a write request", relationLabel: "no SQL runs", variant: "boundary" },
            ],
          },
        ],
      },
      {
        id: "runtime-admission",
        label: "Deterministic gates (ANSWER + SQL)",
        summary: "An answer is only a proposal; the SQL safety service turns it into a plan only after every gate passes.",
        variant: "control",
        layout: { type: "rows", rows: [4, 4] },
        stages: [
          {
            id: "parse",
            nodes: [{ id: "parse", label: "sqlglot Parse", subtitle: "exactly one statement", variant: "control" }],
            edge: { label: "policy" },
          },
          {
            id: "sql-policy",
            nodes: [{ id: "sql-policy", label: "Policy", subtitle: "SELECT only, allowlisted functions, joins on declared keys", variant: "control" }],
            edge: { label: "authorizes" },
          },
          {
            id: "authority",
            nodes: [{ id: "authority", label: "Request Authority", subtitle: "every table must be in this request's context", variant: "control" }],
            edge: { label: "checks grain" },
          },
          {
            id: "grain",
            nodes: [{ id: "grain", label: "Grain Safety", subtitle: "no sum repeated across a parent-child join", variant: "analyzer" }],
            edge: { label: "checks values" },
          },
          {
            id: "values",
            nodes: [{ id: "values", label: "Stored Values", subtitle: "a filter literal takes the stored spelling", variant: "control" }],
            edge: { label: "plans" },
          },
          {
            id: "explain",
            nodes: [{ id: "explain", label: "EXPLAIN + Cost Gate", subtitle: "read-only transaction, plan limits", variant: "analyzer" }],
            edge: { label: "executes" },
          },
          {
            id: "executor",
            nodes: [{ id: "executor", label: "Read-Only Run", subtitle: "reader role, statement timeout, row cap", variant: "service" }],
            edge: { label: "records" },
          },
          {
            id: "result",
            nodes: [{ id: "result", label: "Answer + Audit Record", subtitle: "table, chart, SQL and every check", variant: "output" }],
          },
        ],
      },
    ],
    notes: [
      "The model never holds credentials, authority or an execution tool; it can ask for a table left out of the context, and the context is widened once.",
      "Authority and write rejections are final. A rejection the model can fix (a parse error, an unknown column, a fan-out, the cost limit) gets one repair round.",
      "Report charts keep the SQL that passed the gates and rerun it through the same gates whenever the report opens or refreshes.",
      "Questions run on PostgreSQL through the connection's own read-only role; connections to other engines can be tested and browsed.",
    ],
  },
  "ml-platform-infrastructure": {
    "projectId": "ml-platform-infrastructure",
    "description": "ML Platform architecture: a project-scoped web workspace and management API commit lifecycle intent to PostgreSQL. Reconcilers drive Kubernetes, Argo Workflows, MLflow and KServe toward desired state. A separate Go inference gateway governs prediction, streaming chat and function calls. OIDC roles, quotas, audit and telemetry span these boundaries.",
    "paths": [
        {
            "id": "management-plane",
            "label": "Control plane and reconciliation",
            "summary": "The API records desired state; asynchronous reconcilers turn that intent into external resources.",
            "variant": "control",
            "layout": {
                "type": "rows",
                "rows": [
                    3,
                    2
                ]
            },
            "stages": [
                {
                    "id": "workspace",
                    "nodes": [
                        {
                            "id": "ui",
                            "label": "Web workspace",
                            "subtitle": "React, same-origin session",
                            "variant": "client"
                        }
                    ],
                    "edge": {
                        "label": "OIDC + project roles"
                    }
                },
                {
                    "id": "api",
                    "nodes": [
                        {
                            "id": "api",
                            "label": "Control plane API",
                            "subtitle": "authorize, validate, audit",
                            "variant": "control"
                        }
                    ],
                    "edge": {
                        "label": "commit intent"
                    }
                },
                {
                    "id": "state",
                    "nodes": [
                        {
                            "id": "db",
                            "label": "PostgreSQL",
                            "subtitle": "lifecycle truth, trace context",
                            "variant": "storage"
                        }
                    ],
                    "edge": {
                        "label": "read desired state",
                        "variant": "async"
                    }
                },
                {
                    "id": "reconcilers",
                    "nodes": [
                        {
                            "id": "reconcilers",
                            "label": "Reconcilers",
                            "subtitle": "schedules, runs, publications, rollouts",
                            "variant": "control"
                        }
                    ],
                    "edge": {
                        "label": "apply + observe",
                        "relation": "branch"
                    }
                },
                {
                    "id": "systems",
                    "nodes": [
                        {
                            "id": "kubernetes",
                            "label": "Kubernetes + Argo",
                            "subtitle": "namespaces, quotas, workflow DAGs",
                            "variant": "service"
                        },
                        {
                            "id": "registry-serving",
                            "label": "MLflow + KServe",
                            "subtitle": "aliases, immutable serving revisions",
                            "variant": "service"
                        }
                    ]
                }
            ]
        },
        {
            "id": "inference-plane",
            "label": "Inference data plane",
            "summary": "Prediction traffic bypasses the management API. Caller scope, endpoint readiness and budgets are checked at the gateway.",
            "variant": "primary",
            "layout": {
                "type": "rows",
                "rows": [
                    2,
                    2
                ]
            },
            "stages": [
                {
                    "id": "caller",
                    "nodes": [
                        {
                            "id": "caller",
                            "label": "External caller",
                            "subtitle": "API key or OIDC token",
                            "variant": "client"
                        }
                    ],
                    "edge": {
                        "label": "predict, chat, invoke"
                    }
                },
                {
                    "id": "gateway",
                    "nodes": [
                        {
                            "id": "gateway",
                            "label": "Inference gateway",
                            "subtitle": "Go, endpoint scope, shared budgets",
                            "variant": "boundary"
                        }
                    ],
                    "edge": {
                        "label": "forward / stream"
                    }
                },
                {
                    "id": "serving",
                    "nodes": [
                        {
                            "id": "serving",
                            "label": "KServe + Knative",
                            "subtitle": "revision routing, canary split",
                            "variant": "service"
                        }
                    ],
                    "edge": {
                        "label": "serve",
                        "relation": "branch"
                    }
                },
                {
                    "id": "runtimes",
                    "nodes": [
                        {
                            "id": "classic",
                            "label": "MLflow server",
                            "subtitle": "classic model inference",
                            "variant": "service"
                        },
                        {
                            "id": "llm",
                            "label": "vLLM",
                            "subtitle": "GPU acceptance pending",
                            "variant": "service"
                        },
                        {
                            "id": "functions",
                            "label": "Container function",
                            "subtitle": "JSON invoke, scale to zero",
                            "variant": "service"
                        }
                    ]
                }
            ]
        },
        {
            "id": "data-quality",
            "label": "Scheduled scoring and model quality",
            "summary": "Freeze execution identities, publish versioned predictions and trigger an independent monitoring run through a transactional publication event.",
            "variant": "control",
            "layout": {
                "type": "rows",
                "rows": [
                    3,
                    2
                ]
            },
            "stages": [
                {
                    "id": "scheduled-data",
                    "nodes": [
                        {
                            "id": "scheduled-data",
                            "label": "Schedule + dataset",
                            "subtitle": "processing date \u00b7 immutable snapshot",
                            "variant": "control"
                        }
                    ],
                    "edge": {
                        "label": "dispatch Argo run",
                        "variant": "async"
                    }
                },
                {
                    "id": "batch-worker",
                    "nodes": [
                        {
                            "id": "batch-worker",
                            "label": "Batch worker",
                            "subtitle": "verified model + bounded Parquet scoring",
                            "variant": "service"
                        }
                    ],
                    "edge": {
                        "label": "publish + commit",
                        "variant": "async"
                    }
                },
                {
                    "id": "output-catalog",
                    "nodes": [
                        {
                            "id": "output-catalog",
                            "label": "S3 + dataset catalog",
                            "subtitle": "version \u00b7 integrity \u00b7 producer lineage",
                            "variant": "storage"
                        }
                    ],
                    "edge": {
                        "label": "transactional outbox",
                        "variant": "async"
                    }
                },
                {
                    "id": "quality-worker",
                    "nodes": [
                        {
                            "id": "quality-worker",
                            "label": "Monitoring rule + worker",
                            "subtitle": "pinned reference \u00b7 date-matched feedback",
                            "variant": "control"
                        }
                    ],
                    "edge": {
                        "label": "persist report",
                        "variant": "async"
                    }
                },
                {
                    "id": "quality-report",
                    "nodes": [
                        {
                            "id": "quality-report",
                            "label": "Model quality report",
                            "subtitle": "PSI \u00b7 coverage \u00b7 predictive metrics",
                            "variant": "storage"
                        }
                    ]
                }
            ]
        },
        {
            "id": "lifecycle",
            "label": "Training to serving",
            "summary": "Run lineage, evaluation and promotion govern which artifact becomes an immutable deployment revision.",
            "variant": "control",
            "layout": {
                "type": "rows",
                "rows": [
                    3,
                    2
                ]
            },
            "stages": [
                {
                    "id": "training",
                    "nodes": [
                        {
                            "id": "training",
                            "label": "Job / pipeline",
                            "subtitle": "Argo Workflows, run lineage",
                            "variant": "service"
                        }
                    ],
                    "edge": {
                        "label": "register output"
                    }
                },
                {
                    "id": "versions",
                    "nodes": [
                        {
                            "id": "versions",
                            "label": "Model version",
                            "subtitle": "MLflow or Hugging Face",
                            "variant": "storage"
                        }
                    ],
                    "edge": {
                        "label": "acceptance thresholds"
                    }
                },
                {
                    "id": "evaluation",
                    "nodes": [
                        {
                            "id": "evaluation",
                            "label": "Evaluation",
                            "subtitle": "candidate or rejected",
                            "variant": "analyzer"
                        }
                    ],
                    "edge": {
                        "label": "promote"
                    }
                },
                {
                    "id": "promotion",
                    "nodes": [
                        {
                            "id": "champion",
                            "label": "Champion",
                            "subtitle": "registry alias reconciliation",
                            "variant": "control"
                        }
                    ],
                    "edge": {
                        "label": "create revision"
                    }
                },
                {
                    "id": "release",
                    "nodes": [
                        {
                            "id": "revision",
                            "label": "Deployment revision",
                            "subtitle": "canary gates, rollback",
                            "variant": "output"
                        }
                    ]
                }
            ]
        },
        {
            "id": "telemetry",
            "label": "Observability",
            "summary": "Durable trace context connects API changes to background work. Metrics inform both operations and release decisions.",
            "variant": "observability",
            "layout": {
                "type": "rows",
                "rows": [
                    2,
                    2
                ]
            },
            "stages": [
                {
                    "id": "sources",
                    "nodes": [
                        {
                            "id": "telemetry-sources",
                            "label": "API, reconcilers, gateway",
                            "subtitle": "traces, metrics, structured logs",
                            "variant": "service"
                        }
                    ],
                    "edge": {
                        "label": "export",
                        "variant": "observability"
                    }
                },
                {
                    "id": "collector",
                    "nodes": [
                        {
                            "id": "collector",
                            "label": "OTel Collector",
                            "subtitle": "shared telemetry pipeline",
                            "variant": "observability"
                        }
                    ],
                    "edge": {
                        "label": "route",
                        "relation": "branch"
                    }
                },
                {
                    "id": "stores",
                    "nodes": [
                        {
                            "id": "prometheus",
                            "label": "Prometheus",
                            "subtitle": "health + revision metrics",
                            "variant": "observability"
                        },
                        {
                            "id": "tempo",
                            "label": "Tempo",
                            "subtitle": "request-to-reconciler traces",
                            "variant": "observability"
                        }
                    ],
                    "edge": {
                        "label": "inspect"
                    }
                },
                {
                    "id": "operations",
                    "nodes": [
                        {
                            "id": "monitor",
                            "label": "Monitor + Grafana",
                            "subtitle": "health, trends, alerts",
                            "variant": "output"
                        }
                    ]
                }
            ]
        }
    ],
    "notes": [
        "PostgreSQL owns lifecycle intent; reconcilers own convergence with external systems.",
        "The UI calls the platform API rather than Kubernetes, Argo, MLflow or KServe directly.",
        "GPU quotas constrain deployment and canary requests; immutable revisions retain runtime settings.",
        "CPU lifecycle and scheduled scoring run end to end in the local Kubernetes lab."
    ]
},
  "agentic-sre": {
    projectId: "agentic-sre",
    description:
      "In remote mode a Connector runs inside the customer cluster, holds every credential with read-only RBAC and no Secrets, lists and watches each scope, and dials out to the control plane over gRPC with mutual TLS; nothing is exposed inbound. Inside the control plane, the alert stream opens or continues incidents and the change stream feeds an evidence journal that records object versions, observation times and explicit gaps. Each diagnosis revision freezes its evidence manifest. The deterministic RCA engine forms hypotheses and information gaps, a bounded investigator spends one legal read at a time through the Connector with every read taped, and each observation becomes a typed Finding before verification and resolution run again. The stored revision carries its coverage record and digests, and remediation is proposed for an operator, never executed.",
    paths: [
      {
        id: "connector-boundary",
        label: "Connector boundary",
        summary: "The Connector is the only component that touches the cluster; it dials out, and the control plane holds no customer credential.",
        variant: "control",
        stages: [
          {
            id: "cluster-sources",
            nodes: [
              { id: "kube-api", label: "Kubernetes API", subtitle: "objects + Events, list + watch", variant: "observability" },
              { id: "alertmanager", label: "Alertmanager", subtitle: "alerts", variant: "observability" },
              { id: "telemetry", label: "Prometheus, Loki, Tempo", subtitle: "bounded queries", variant: "observability" },
            ],
            edge: { label: "reads", variant: "observability", relation: "merge" },
          },
          {
            id: "connector",
            nodes: [{ id: "connector", label: "Connector", subtitle: "dials out over gRPC, read-only RBAC", variant: "control" }],
            edge: { label: "mTLS", variant: "control" },
          },
          {
            id: "gateway",
            nodes: [{ id: "gateway", label: "Gateway", subtitle: "control plane, no customer credential", variant: "service" }],
          },
        ],
      },
      {
        id: "control-plane-flow",
        label: "Control plane data flow",
        summary: "Streams become an evidence journal, each revision freezes its manifest, and the stored diagnosis carries its coverage record and digests.",
        variant: "primary",
        layout: { type: "rows", rows: [3, 2] },
        stages: [
          {
            id: "intake",
            nodes: [
              { id: "incident-intake", label: "Incident intake", subtitle: "alert occurrences, episodes", variant: "service" },
              { id: "evidence-journal", label: "Evidence journal", subtitle: "PostgreSQL, versions, times, gaps", variant: "storage" },
            ],
            edge: { label: "freeze", relation: "merge" },
          },
          {
            id: "manifest",
            nodes: [{ id: "manifest", label: "Evidence manifest", subtitle: "frozen per diagnosis revision", variant: "storage" }],
            edge: { label: "feeds" },
          },
          {
            id: "engine",
            nodes: [{ id: "engine", label: "Deterministic RCA engine", subtitle: "bounded investigator gathers evidence", variant: "control" }],
            edge: { label: "stores", variant: "control" },
          },
          {
            id: "revision",
            nodes: [{ id: "revision", label: "Diagnosis revision", subtitle: "coverage record, digests", variant: "output" }],
            edge: { label: "surfaces", relation: "branch" },
          },
          {
            id: "surfaces",
            nodes: [
              { id: "console", label: "Console, API, reports", subtitle: "single, competing, not established", variant: "output" },
              { id: "remediation", label: "Proposed remediation", subtitle: "operator reviews, never executed", variant: "boundary" },
            ],
          },
        ],
      },
      {
        id: "rca-loop",
        label: "Deterministic RCA loop",
        summary: "The engine forms hypotheses, the bounded investigator spends one legal read, and evidence is normalized into a Finding before the diagnosis can change.",
        variant: "control",
        layout: { type: "rows", rows: [2, 2, 2] },
        stages: [
          {
            id: "incident",
            nodes: [{ id: "incident", label: "Alert + observation cutoff", subtitle: "changes and symptoms at the boundary", variant: "client" }],
            edge: { label: "seeds" },
          },
          {
            id: "rca",
            nodes: [{ id: "rca", label: "Deterministic RCA", subtitle: "hypotheses, information gaps", variant: "control" }],
            edge: { label: "requests one read" },
          },
          {
            id: "investigator",
            nodes: [{ id: "investigator", label: "Bounded investigator", subtitle: "select, validate scope + budget", variant: "analyzer" }],
            edge: { label: "executes", variant: "control" },
          },
          {
            id: "read",
            nodes: [{ id: "read", label: "One legal observation", subtitle: "through the Connector, within budget", variant: "service" }],
            edge: { label: "stores" },
          },
          {
            id: "evidence-store",
            nodes: [{ id: "evidence-store", label: "EvidenceStore → normalization", subtitle: "typed Finding", variant: "control" }],
            edge: { label: "rebuild + verify", relation: "branch" },
          },
          {
            id: "resolution",
            nodes: [
              { id: "diagnosis", label: "Leader by claim tier", subtitle: "causal path, confidence, resolution", variant: "output" },
              { id: "gap", label: "Remaining gap", subtitle: "loops back for one more read", variant: "boundary" },
            ],
          },
        ],
      },
    ],
    notes: [
      "The investigator and the judge are separate: an optional LLM policy can choose among already-legal reads, but normalization, hypothesis rebuilding, verification and root-cause resolution stay deterministic, and every reported measurement ran with zero model calls.",
      "In remote mode the control plane holds no customer credential. Secrets are denied twice, by read-only RBAC and by the Connector's deny list; preflight, one-time enrollment, certificate rotation, revocation and Helm packaging are implemented and lab-validated.",
      "The Connector watches each scope instead of polling: on the lab a change reached the journal at a median of 1.2 s, down from 21.5 s, and a watch that cannot resume gaps only its own scope.",
      "Evidence is admitted by when the Connector observed it. Each revision records per-scope source continuity and transport completeness; configuration frontier closure requires continuous observation and proven delivery.",
      "Each revision freezes its evidence manifest and the ordered tape of provider reads, so offline replay can verify the manifest, tape and epistemic digests. Remediation is proposed for an operator and never executed.",
    ],
  },
} satisfies Record<string, ArchitectureDefinition>;

export function getProjectArchitecture(projectId: string) {
  return architectures[projectId as keyof typeof architectures];
}
