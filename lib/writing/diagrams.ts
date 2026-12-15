export const WRITING_DIAGRAM_IDS = [
  "kafka-idempotency-flow",
  "transactional-outbox-flow",
  "agent-trust-boundary",
  "rag-citation-pipeline",
  "agent-policy-flow",
  "refund-execution-sequence",
  "commerce-processing-lifecycle",
  "model-promotion-control-loop",
  "confirmation-lifecycle",
  "unknown-write-outcome",
  "decision-authority-execution",
  "agent-evaluation-tracks",
  "feature-definition-lineage",
  "feature-pipeline-gates",
  "dag-retry-semantics",
  "reranker-tradeoff",
  "agent-authority-boundary",
  "frozen-change-control",
  "grain-fanout-normalization",
  "execution-based-evaluation",
  "sql-admission-queryplan",
  "deterministic-investigation-loop",
  "agent-evidence-feedback-loop",
  "observability-optimization-architecture",
  "research-loop-working-memory",
  "intent-reconcile-loop",
  "gateway-control-plane-split",
  "canary-gate-decision",
  "batch-lineage-monitoring",
  "shared-limiter-admission",
  "quantity-calculation-path",
  "redis-clock-window-jump",
  "rate-limit-arrival-boundary",
  "planted-bug-three-witnesses",
  "judge-evidence-versions",
  "tool-receipt-match",
] as const;

export type WritingDiagramId = (typeof WRITING_DIAGRAM_IDS)[number];

export function isWritingDiagramId(value: string): value is WritingDiagramId {
  return (WRITING_DIAGRAM_IDS as readonly string[]).includes(value);
}
