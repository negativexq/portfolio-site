export const commerceProjectUrl = "https://omerfkoc.dev/projects/real-time-commerce-platform";

const repo = "https://github.com/negativexq/real-time-commerce-platform";
export const commerceSource = (path: string) => `${repo}/blob/main/${path}`;

export const commerceMeta = {
  image: "/projects/real-time-commerce-platform/overview.png",
  imageAlt: "The console's Overview: throughput, p95 latency, consumer lag, fraud alerts, dead letters and outbox backlog above the event pipeline from generator to outbox publisher.",
  keywords: [
    "event-driven commerce",
    "Kafka at-least-once processing",
    "idempotent consumer",
    "transactional outbox",
    "Go Kafka consumer",
    "dead letter queue replay",
  ],
} as const;

export const commerceCapabilities = [
  { title: "Generate realistic journeys", description: "Seeded personas, from normal shoppers to bots, account takeovers and discount hunters, produce versioned events in a valid order: sessions, carts, orders, payments and refunds. Eight fixed scenarios bound the count and rate.", benefit: "Every run is repeatable from its seed, so a result can be checked again." },
  { title: "Apply each event once", description: "Delivery is at least once. A Redis lease stops two workers from processing the same event at the same time, and PostgreSQL uniqueness rejects a second durable effect.", benefit: "A redelivered payment is recognised and skipped instead of charging an order twice." },
  { title: "Commit atomically", description: "Business state, the fraud decision and the outbox row for one event commit in one transaction. The Kafka offset moves only after that, in bounded batches that never skip an unresolved record.", benefit: "A crash at any point leaves either everything or nothing, and the event comes back." },
  { title: "Score fraud as it streams", description: "Deterministic rules, among them payment velocity, failed-payment bursts, new devices, country mismatch and refund abuse, produce APPROVE, REVIEW or BLOCK with an explainable score. Alerts leave through a transactional outbox.", benefit: "Every alert names the rules it matched and is published only if its decision committed." },
  { title: "Keep failures recoverable", description: "Transient failures retry with capped, jittered backoff. Invalid or exhausted records go to a dead-letter topic, a sink copies them into PostgreSQL, and the console triages, discards or replays them.", benefit: "Replay is offered only for failures where a second try can succeed." },
] as const;

export const commerceProcessorSteps = [
  ["Validate.", "One shared envelope and payload registry checks the record. An invalid contract goes straight to the dead-letter topic."],
  ["Lease.", "A token-checked Redis lease reserves the event. If it is already completed the record is a duplicate and is skipped; if another worker holds it, the record stays unresolved and its offset is not committed."],
  ["Write once.", "Business state, the fraud decision, the processed_events row and the outbox row commit in one PostgreSQL transaction, together with the other new events of the same fetched batch."],
  ["Retry or dead-letter.", "A transient error retries with capped, jittered backoff. A permanent error, or retries running out, releases the lease and publishes the record to the dead-letter topic, confirmed before going further."],
  ["Mark complete.", "After the commit Redis records the event as completed, so a redelivery is recognised quickly. If Redis forgets, PostgreSQL uniqueness still refuses a second effect."],
  ["Commit the offset.", "Offsets are committed per partition in contiguous batches of 50 records or 100 ms, flushed on idle, rebalance and shutdown, and never past an unresolved record."],
] as const;

export const commerceGuarantees = [
  ["No lost events", "Offsets are committed only after terminal handling: applied, recognised as a duplicate, or confirmed in the dead-letter topic."],
  ["No double effects", "A Redis token-checked lease coordinates active work, and PostgreSQL uniqueness on processed_events and business keys protects durable effects even if Redis forgets."],
  ["Alerts follow decisions", "Fraud alerts and outbox rows commit with the decision. A separate publisher claims committed rows and publishes at least once."],
  ["Ordering", "Per partition, with events keyed by customer. There is no global order."],
] as const;

export const commerceContracts = [
  { title: "A dead letter is confirmed before the offset moves", description: "The processor publishes a failed record and waits for Kafka to confirm it before committing the source offset, so a crash in between redelivers the event instead of losing it.", source: "docs/event-processor.md" },
  { title: "A database outage cannot block the failure path", description: "The processor only publishes failures to Kafka. A separate sink, idempotent on topic, partition and offset, copies them into PostgreSQL.", source: "docs/event-processor.md" },
  { title: "Replay changes status only after delivery", description: "A replay re-publishes the original key, value and headers to the source topic. The row stays locked while it sends, and its status changes only after Kafka confirms delivery.", source: "README.md#the-dead-letter-loop" },
  { title: "Alerts never outrun their decision", description: "The outbox row commits in the same transaction as the fraud alert it carries. If the publisher crashes mid-send, the row is still pending and is published on the next pass.", source: "docs/fraud-engine.md" },
] as const;

export const commerceDecisions = [
  { title: "Two layers of idempotency", description: "Redis alone is fast but reconstructible: a restart or an expired lease can forget an event. PostgreSQL alone pays a database round trip for every record. Redis answers the common case and coordinates workers; the processed_events ledger is the authority when Redis cannot answer." },
  { title: "At least once, applied once", description: "Exactly-once across Kafka and PostgreSQL would need a second coordination protocol. Instead the consumer is idempotent: duplicates are expected, and every write path is built to tolerate them." },
  { title: "Port the processor when the numbers say so", description: "The Go processor replaced the Python one only after an A/B on the unchanged benchmark, from the same reset state. Go held 1,400 evt/s where Python fell behind, at about 19 times lower p95 latency and 30–35% less CPU." },
  { title: "One transaction per batch", description: "Every event used to pay for its own COMMIT. Committing the new events of each fetched batch together cut PostgreSQL commits from about 900–1,700 a second to 40–55. A failed batch is retried one event at a time, so one bad event never takes the others down." },
  { title: "Replay only what can succeed", description: "Only retry-exhausted and missing-dependency records are marked replayable. The others fail the same way every time, so the console offers triage and bulk discard instead of a button that cannot work." },
] as const;

export const commerceRuntimeAb = [
  ["1,200 evt/s", "Python", "1,197", "235 ms", "2 of 2"],
  ["1,200 evt/s", "Go", "1,197", "51 ms", "2 of 2"],
  ["1,400 evt/s", "Python", "1,371", "1,686 ms", "0 of 2"],
  ["1,400 evt/s", "Go", "1,395", "89 ms", "2 of 2"],
  ["1,700 evt/s", "Python", "1,477", "12,939 ms", "0 of 2"],
  ["1,700 evt/s", "Go", "1,676", "1,065 ms", "0 of 2"],
] as const;

export const commerceGroupCommit = [
  ["One transaction per event", "2,572 evt/s", "~2,220 evt/s"],
  ["One per batch (default)", "3,018 evt/s", "~2,800 evt/s"],
] as const;

const shot = (file: string, width: number, height: number) => ({
  file,
  src: `/projects/real-time-commerce-platform/${file}`,
  width,
  height,
});

// Screenshots and recordings from the repository README.
export const commerceScreenshots = [
  { ...shot("overview.png", 2880, 1800), title: "See the whole pipeline", description: "Six KPIs with short trends, the pipeline stage by stage and service levels against their alert limits. Ten open tabs cost Prometheus no more than one.", alt: "Overview: throughput, p95 latency, consumer lag, fraud alerts, dead letters and outbox backlog; the event pipeline from generator to outbox publisher; service-level gauges." },
  { ...shot("scenarios.png", 2880, 1864), title: "Start a scenario", description: "Eight fixed scenarios, each with a stated purpose. Count, rate, seed and anomalies are bounded on the server, and mixed traffic takes a persona distribution.", alt: "Scenarios page: the catalog with Mixed traffic selected, its persona distribution, event count, rate and seed, and the Start scenario button." },
  { ...shot("run-live.gif", 1280, 501), title: "Watch a run live", description: "Progress streams over Server-Sent Events: generated and processed counts, dead letters and fraud decisions as they are made.", alt: "A mixed-traffic run in progress: the generated percentage climbing, processed events keeping pace, dead letters, and approve, review and block counts growing." },
  { ...shot("runs.png", 2880, 1800), title: "Keep every run", description: "Each run's exact outcome is read from PostgreSQL rather than Prometheus, so its numbers never drift with a scrape interval.", alt: "Runs page: run history with scenario, status, events, decisions and start time." },
  { ...shot("fraud.png", 2880, 1800), title: "Read every fraud decision", description: "Decisions across runs, alerts by severity, and each alert's score, decision, matched rules and whether the outbox has published it.", alt: "Fraud page: 20,165 decisions split into approve, review and block, alerts by severity, and the latest alerts with matched rules and publication state." },
  { ...shot("dlq.png", 2880, 1800), title: "Triage dead letters", description: "Every record the processor could not apply, grouped by status and failure category. Replayable categories are marked; the rest can be triaged or discarded in bulk.", alt: "Dead letters page: records waiting for a look, counts by status, failure categories with Replayable badges and bulk actions, and the most recent records." },
  { ...shot("dlq-drawer.png", 2880, 1800), title: "Follow a replay", description: "The original payload and headers, why it failed and where it came from. If a replay dead-letters again, the drawer links the new record.", alt: "A dead letter's drawer: a replayed record whose replay failed again, with a link to the new record, the reason, source partition and offset, the payload, headers and triage actions." },
  { ...shot("infrastructure-alert.png", 2880, 1800), title: "See an alert fire", description: "The DLQ sink was stopped on purpose, and DLQSinkDown fired a minute later. Critical alerts stay in the bell until they resolve.", alt: "Infrastructure page with the alerts popover open: DLQ sink is down, a critical alert, and the DLQ Sink row marked Down." },
  { ...shot("grafana.png", 2880, 1800), title: "Watch it in Grafana", description: "Commerce Platform Overview, one of seven provisioned dashboards: lag, rates, processing p50/p95/p99, dead letters, duplicates, fraud and outbox.", alt: "Grafana Commerce Platform Overview: health, consumer lag, received and processed rates, processing latency, DLQ and duplicate rate, fraud decisions, alerts and pending outbox rows." },
] as const;

export const commerceDeepDive = [
  ["Architecture and failure recovery", "docs/architecture/README.md"],
  ["Design decisions", "docs/architecture/design-decisions.md"],
  ["Event processor", "docs/event-processor.md"],
  ["Go processor", "services/event_processor_go/README.md"],
  ["Runtime A/B: Python vs Go", "artifacts/benchmark/runtime-ab-20261127/README.md"],
  ["Group commit A/B", "artifacts/benchmark/group-commit-ab-20261128/README.md"],
  ["Performance report", "docs/performance-report.md"],
  ["Fraud engine and outbox", "docs/fraud-engine.md"],
  ["Observability", "docs/observability.md"],
] as const;
