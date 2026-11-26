export const modelOpsProjectUrl = "https://omerfkoc.dev/projects/modelops-control-plane";

const repo = "https://github.com/negativexq/modelops-control-plane";
export const modelOpsSource = (path: string) => `${repo}/blob/main/${path}`;

export const modelOpsMeta = {
  image: "/projects/modelops-control-plane/overview.png",
  imageAlt: "ModelOps overview with rollout outcomes, the gateway fanning out to every active model with its live traffic split, and two rollouts in flight.",
  keywords: [
    "ModelOps control plane",
    "statistical canary analysis",
    "canary deployment",
    "delayed ground truth",
    "automated rollback",
    "model drift detection",
  ],
} as const;

export const modelOpsCapabilities = [
  { title: "Ramp traffic gradually", description: "A canary climbs 10%, 25%, then 50%, one tested step at a time, and a pass at 50% promotes it. Traffic goes through a real gateway with sticky routing, a circuit breaker per version and rate limits.", benefit: "A bad version reaches a small share of requests before anyone has to notice it." },
  { title: "Decide with statistics", description: "Error rate, p95 latency and recall each come with a confidence interval and a p-value. A check fails only when the whole interval is past the limit, and the error budget is spent across a rollout's repeated evaluations.", benefit: "Two unlucky requests cannot roll back a good model, and re-checking every cycle cannot add up to a false rollback." },
  { title: "Judge quality, not just uptime", description: "Ground-truth labels arrive late and incomplete through a real ingestion API. Quality checks wait for a matured window and enough positive examples. Before any label arrives, drift checks compare the canary's inputs and scores with its training data.", benefit: "A model that answers fast but predicts badly is caught too." },
  { title: "Act on its own, explain itself", description: "A worker promotes, rolls back or freezes the rollout for a human. Every check writes a sentence saying why, the timeline tells the whole story, and each decision sends a signed webhook.", benefit: "An operator reads why a rollout ended instead of reconstructing it from graphs." },
  { title: "Heal routing drift", description: "The database holds the desired traffic split, the router holds the observed one. A reconciler repairs any difference, even after the router restarts and forgets everything.", benefit: "A restart or a failed push never leaves traffic on the wrong version." },
] as const;

export const modelOpsWorkflowSteps = [
  ["Start.", "A rollout sends 10% of a model's traffic to the canary. The worker reads its state from the control plane every cycle and acts through the same API an operator uses."],
  ["Measure.", "Reliability checks read the most recent window. Quality checks read an older, matured window, because labels arrive late."],
  ["Decide.", "Each check compares the canary with stable and stores the interval it measured. One FAIL rolls the canary back; one INCONCLUSIVE holds it where it is."],
  ["Step up.", "A PASS moves the canary to 25%, then 50%. A pass at 50%, while both sides still serve real traffic, promotes it."],
  ["Freeze.", "A rollout that stays undecided after its retries is frozen for a human, who promotes or rolls it back from the dashboard."],
  ["Explain.", "Every state change, worker action and policy result lands on one timeline, marked automatic or manual with the operator's name."],
] as const;

export const modelOpsChecks = [
  ["max_error_rate", "Canary 5xx share", "Wilson score interval, exact binomial test"],
  ["latency_p95_increase", "Canary p95 vs stable p95", "Bootstrap interval of the p95 ratio, one-sided Mann-Whitney U"],
  ["minimum_recall", "Recall over matured labels", "Wilson score interval, exact binomial test"],
  ["feature_drift", "Canary inputs vs training data, no labels needed", "PSI corrected for sample size, chi-square with Bonferroni"],
  ["prediction_drift", "Canary scores vs validation scores, no labels needed", "PSI corrected for sample size, chi-square test"],
  ["Evidence gates", "Enough requests, labels, label coverage and positive labels", "Gates: INCONCLUSIVE until met"],
] as const;

export const modelOpsContracts = [
  { title: "A down canary is never hidden", description: "The gateway never sends a request to a different version when one is down. A failed request is answered 503 and recorded against the version it was meant for, so a broken canary is rolled back instead of looking idle.", source: "docs/DESIGN_NOTES.md#traffic-router" },
  { title: "The database is the truth", description: "Every traffic split change gets a new, monotonic revision in the database. The router's copy is a cache; a failed push never fails the rollout, and the next reconcile tick closes the gap.", source: "docs/DESIGN_NOTES.md#desiredobserved-reconciliation" },
  { title: "Old splits cannot come back", description: "The router rejects any revision older than the one it holds, so a delayed push from a superseded rollout cannot bring back an old traffic split.", source: "docs/DESIGN_NOTES.md#desiredobserved-reconciliation" },
  { title: "Labels are idempotent", description: "A repeated label answers 200, a conflicting one 409 with an audit event, and a label that arrives before its prediction is stored and joined later.", source: "docs/DESIGN_NOTES.md#label-ingestion" },
] as const;

export const modelOpsDecisions = [
  { title: "Fail only on the whole interval", description: "A check fails when the entire confidence interval is past the limit and is INCONCLUSIVE when it straddles it. The first look is held to 97.5% and later looks to more, so a rollout's 95% level covers all its evaluations." },
  { title: "Wait for positive labels", description: "Recall's denominator is positive examples. At a 2% fraud rate a window can hold hundreds of labels and only two frauds, so recall waits for enough positives before it speaks." },
  { title: "Catch drift before labels", description: "Feature drift reads the training profile written next to each model; prediction drift reads its validation scores. Both act from the first window, before any ground truth exists." },
  { title: "A worker with no state", description: "The worker reads everything from the control plane each cycle and only calls its REST endpoints, so a crash or restart loses nothing, and one rollout can be paused without stopping the worker for others." },
  { title: "Keep the boundary narrow", description: "The control plane never talks to a model container, and the router only receives version-to-weight maps, never a host. Each side can be restarted or replaced without the other noticing." },
] as const;

export const modelOpsBenchmarks = [
  ["Latency failure", "+400 ms on canary", "Rolled back", "30.9 s"],
  ["Error failure", "50% 5xx on canary", "Rolled back", "30.7 s"],
  ["Quality failure", "Weak model", "Frozen for a human", "46.3 s"],
  ["Success", "None", "Promoted at 50%, then 100%", "55.9 s"],
] as const;

const shot = (file: string, width: number, height: number) => ({
  file,
  src: `/projects/modelops-control-plane/${file}`,
  width,
  height,
});

// Screenshots and recordings from the repository README.
export const modelOpsScreenshots = [
  { ...shot("overview.png", 2880, 1800), title: "See every model at once", description: "Rollout outcomes and who decided them, the gateway fanning out to each active model with its live split, and the rollouts in flight.", alt: "ModelOps overview: live, promoted, rolled-back and inconclusive rollouts, live routing from the gateway to five models with their splits, and two rollouts in flight." },
  { ...shot("gateway.png", 2880, 2000), title: "Follow every request", description: "Clients, the gateway's rate limit, sticky routing and circuit breakers, then the control loop that measures the split and moves it.", alt: "Gateway page with requests per second, in-flight and unanswered requests, and for each model the path from clients through the gateway to stable and canary, with p95, errors and breaker state per version." },
  { ...shot("gateway-breaker.gif", 1280, 512), title: "Fail fast when a canary is down", description: "After five consecutive failures the breaker opens and the gateway fails fast instead of waiting on timeouts, until a half-open probe succeeds.", alt: "A canary that is down: its circuit breaker is open and the gateway fails its requests fast while stable keeps serving." },
  { ...shot("rollout-over-time.png", 2272, 700), title: "See the rollback", description: "A canary with 400 ms injected: p95 latency per version across the rollout, with the traffic steps, the limit and the moment the worker rolled it back.", alt: "Over time chart: canary p95 latency far above stable, with the limit line and the rollback marker." },
  { ...shot("policy-evidence.png", 2304, 1512), title: "Read the evidence", description: "Each check stores its observed value, the interval drawn against the limit, the p-value and a plain-English reason.", alt: "Policy checks with observed values, confidence intervals drawn against each limit, p-values and plain-English explanations, with the rollout's decision gates and evidence requirements." },
  { ...shot("timeline.png", 2304, 2416), title: "Read the story", description: "Every state change, worker action and policy result in one timeline, top to bottom.", alt: "Timeline of a rollout: traffic steps, policy verdicts with explanations and the automatic rollback." },
  { ...shot("deployment-live.png", 2880, 2000), title: "Control a live rollout", description: "The split the router actually applied, the canary analysis against stable, and the controls to pause automation, promote or roll back.", alt: "A rollout in progress: applied traffic split, canary analysis and operator controls." },
  { ...shot("benchmarks.png", 2880, 1160), title: "Run the benchmarks", description: "Five repeatable end-to-end scenarios, started from the dashboard or the CLI.", alt: "Benchmarks page with the five scenarios and their last results." },
  { ...shot("grafana.png", 2880, 2200), title: "Watch it in Grafana", description: "Canary against stable per model, the control loop and circuit breakers, with decisions marked on every graph.", alt: "Grafana ModelOps Rollouts dashboard." },
  { ...shot("jaeger.png", 2880, 840), title: "Trace one prediction", description: "Router, readiness check, model service and model.inference as one trace in Jaeger.", alt: "Jaeger trace of one prediction from the router to the model's inference span." },
] as const;

export const modelOpsDeepDive = [
  ["Design notes", "docs/DESIGN_NOTES.md"],
  ["Traffic router", "docs/DESIGN_NOTES.md#traffic-router"],
  ["Policy engine", "docs/DESIGN_NOTES.md#policy-engine"],
  ["Automated promotion and rollback", "docs/DESIGN_NOTES.md#automated-promotion--rollback"],
  ["Desired and observed reconciliation", "docs/DESIGN_NOTES.md#desiredobserved-reconciliation"],
  ["Benchmark suite", "docs/DESIGN_NOTES.md#benchmark-suite"],
  ["Observability", "observability/README.md"],
  ["Real-stack CI smoke test", "backend/scripts/ci_smoke_test.py"],
] as const;
