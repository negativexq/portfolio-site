import type { ReactNode } from "react";
import type { WritingDiagramId } from "@/lib/writing/diagrams";

type DiagramFrameProps = {
  id: WritingDiagramId;
  title: string;
  description: string;
  caption: string;
  height: number;
  children: ReactNode;
};

type NodeProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  lines: readonly string[];
  tone?: "default" | "accent" | "muted" | "stop";
};

function DiagramFrame({ id, title, description, caption, height, children }: DiagramFrameProps) {
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  return (
    <figure className="article-diagram">
      <div
        className="article-diagram-scroll"
        role="region"
        aria-label={`${title}. Scroll horizontally if the diagram is wider than the page.`}
        tabIndex={0}
      >
        <svg
          className="article-diagram-canvas"
          viewBox={`0 0 880 ${height}`}
          role="img"
          aria-labelledby={`${titleId} ${descriptionId}`}
        >
          <title id={titleId}>{title}</title>
          <desc id={descriptionId}>{description}</desc>
          {children}
        </svg>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function ArrowMarker({ id }: { id: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path className="diagram-arrow-head" d="M 0 0 L 8 4 L 0 8 z" />
      </marker>
    </defs>
  );
}

function Node({ x, y, width, height, lines, tone = "default" }: NodeProps) {
  const lineHeight = 17;
  const firstY = y + height / 2 - ((lines.length - 1) * lineHeight) / 2 + 4;
  return (
    <g>
      <rect className={`diagram-node diagram-node--${tone}`} x={x} y={y} width={width} height={height} rx="8" />
      <text className="diagram-node-text" x={x + width / 2} y={firstY} textAnchor="middle">
        {lines.map((line, index) => (
          <tspan x={x + width / 2} dy={index === 0 ? 0 : lineHeight} key={line}>{line}</tspan>
        ))}
      </text>
    </g>
  );
}

function Arrow({
  d,
  marker,
  dashed = false,
}: {
  d: string;
  marker: string;
  dashed?: boolean;
}) {
  return <path className={`diagram-arrow${dashed ? " diagram-arrow--dashed" : ""}`} d={d} markerEnd={`url(#${marker})`} />;
}

function Label({ x, y, children, anchor = "middle" }: { x: number; y: number; children: ReactNode; anchor?: "start" | "middle" | "end" }) {
  return <text className="diagram-label" x={x} y={y} textAnchor={anchor}>{children}</text>;
}

function KafkaIdempotencyDiagram() {
  const marker = "kafka-idempotency-arrow";
  return (
    <DiagramFrame
      id="kafka-idempotency-flow"
      title="Kafka processing and durable duplicate recovery"
      description="A Kafka record passes validation, a token-checked Redis lease, and one PostgreSQL transaction before Redis completion and a contiguous offset commit. If PostgreSQL commits but completion or offset handling fails, redelivery checks the durable processed-events ledger and skips the repeated business effect."
      caption="PostgreSQL is the durable idempotency boundary. Redis coordinates active work, while Kafka offsets advance only across contiguous terminal records."
      height={430}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={30} anchor="start">NORMAL PROCESSING</Label>
      <Node x={28} y={54} width={86} height={62} lines={["Kafka", "record"]} />
      <Node x={130} y={54} width={102} height={62} lines={["Consumer", "processor"]} />
      <Node x={248} y={54} width={102} height={62} lines={["Validate", "envelope"]} />
      <Node x={366} y={54} width={112} height={62} lines={["Redis lease", "event_id + token"]} tone="muted" />
      <rect className="diagram-boundary" x={494} y={38} width={146} height={94} rx="10" />
      <Label x={506} y={56} anchor="start">POSTGRESQL TX</Label>
      <Node x={506} y={68} width={122} height={48} lines={["event ledger", "+ effects"]} tone="accent" />
      <Node x={656} y={54} width={96} height={62} lines={["Redis", "complete"]} />
      <Node x={768} y={54} width={84} height={62} lines={["Offset", "tracker"]} />
      <Arrow d="M114 85 H123" marker={marker} />
      <Arrow d="M232 85 H241" marker={marker} />
      <Arrow d="M350 85 H359" marker={marker} />
      <Arrow d="M478 85 H487" marker={marker} />
      <Arrow d="M640 85 H649" marker={marker} />
      <Arrow d="M752 85 H761" marker={marker} />
      <Arrow d="M810 116 V150" marker={marker} />
      <Label x={810} y={169}>commit next contiguous Kafka offset</Label>

      <line className="diagram-divider" x1="28" y1="200" x2="852" y2="200" />
      <Label x={28} y={232} anchor="start">COMMIT-BEFORE-COMPLETION RECOVERY</Label>
      <Node x={28} y={256} width={144} height={68} lines={["PostgreSQL", "work committed"]} tone="accent" />
      <Node x={204} y={256} width={144} height={68} lines={["Redis completion", "or offset fails"]} tone="stop" />
      <Node x={380} y={256} width={126} height={68} lines={["Kafka", "redelivers"]} />
      <Node x={538} y={256} width={144} height={68} lines={["Ledger finds", "same event + hash"]} tone="accent" />
      <Node x={714} y={256} width={138} height={68} lines={["Skip effect", "repair + commit"]} tone="accent" />
      <Arrow d="M172 290 H197" marker={marker} />
      <Arrow d="M348 290 H373" marker={marker} dashed />
      <Arrow d="M506 290 H531" marker={marker} />
      <Arrow d="M682 290 H707" marker={marker} />
      <path className="diagram-failure-mark" d="M270 334 l10 10 m0 -10 l-10 10" />
      <Label x={278} y={368}>offset remains uncommitted</Label>
      <rect className="diagram-result" x={196} y={390} width={488} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={409} textAnchor="middle">Redelivery repeats processing, not the durable side effect.</text>
    </DiagramFrame>
  );
}

function TransactionalOutboxDiagram() {
  const marker = "transactional-outbox-arrow";
  return (
    <DiagramFrame
      id="transactional-outbox-flow"
      title="Transactional outbox atomic and external boundaries"
      description="A PostgreSQL transaction commits fraud business state and a pending outbox row together. A separate publisher claims the row, publishes the stored event to Kafka, and then marks the row published. A crash after Kafka delivery but before the status update causes the claim lease to expire and the same deterministic event to be published again."
      caption="Business state and publication intent share one PostgreSQL commit. Kafka delivery remains an external, at-least-once boundary."
      height={470}
    >
      <ArrowMarker id={marker} />
      <rect className="diagram-boundary diagram-boundary--accent" x={28} y={42} width={312} height={166} rx="10" />
      <Label x={44} y={64} anchor="start">SAFE ATOMIC BOUNDARY: POSTGRESQL</Label>
      <Node x={48} y={82} width={126} height={72} lines={["Fraud state", "evaluation + alert"]} tone="accent" />
      <Node x={194} y={82} width={126} height={72} lines={["Outbox row", "PENDING + bytes"]} tone="accent" />
      <line className="diagram-link" x1="174" y1="118" x2="194" y2="118" />
      <text className="diagram-result-text" x={184} y={184} textAnchor="middle">one commit, or neither row survives</text>

      <Node x={392} y={82} width={164} height={72} lines={["Outbox publisher", "claim: PUBLISHING", "+ token"]} tone="muted" />
      <Arrow d="M340 118 H385" marker={marker} />
      <Label x={366} y={105}>SKIP LOCKED</Label>

      <line className="diagram-external-boundary" x1="590" y1="28" x2="590" y2="222" />
      <Label x={602} y={48} anchor="start">EXTERNAL BOUNDARY</Label>
      <Node x={632} y={82} width={190} height={72} lines={["Kafka publish", "idempotent producer", "acks=all"]} />
      <Arrow d="M556 118 H625" marker={marker} />

      <Node x={392} y={286} width={164} height={68} lines={["Status update", "PUBLISHED"]} tone="accent" />
      <Arrow d="M727 154 V244 H563 V286" marker={marker} />
      <Label x={680} y={236}>confirmed delivery</Label>

      <path className="diagram-failure-mark" d="M578 236 l12 12 m0 -12 l-12 12" />
      <Node x={632} y={286} width={190} height={68} lines={["Crash window", "publish succeeded", "status not committed"]} tone="stop" />
      <Arrow d="M727 154 V279" marker={marker} dashed />
      <Node x={632} y={390} width={190} height={56} lines={["Claim TTL expires", "republish same event_id"]} tone="muted" />
      <Arrow d="M727 354 V383" marker={marker} dashed />
      <Arrow d="M632 418 H590 V118 H625" marker={marker} dashed />
      <Label x={392} y={414} anchor="start">Consumer idempotency still required</Label>
    </DiagramFrame>
  );
}

function AgentTrustBoundaryDiagram() {
  const marker = "agent-trust-arrow";
  return (
    <DiagramFrame
      id="agent-trust-boundary"
      title="Agent text and execution trust boundaries"
      description="User input, retrieved knowledge, and memory can influence the model proposal. Deterministic software then grounds explicit targets in the current message, compiles a typed tool request, evaluates policy against authenticated scope, and routes confirmation or human escalation before privileged tool execution."
      caption="Text can shape a proposal, but it cannot grant execution authority. Authenticated scope, grounding, policy, and revalidation remain server-owned."
      height={500}
    >
      <ArrowMarker id={marker} />
      <rect className="diagram-zone diagram-zone--untrusted" x={28} y={36} width={824} height={126} rx="10" />
      <Label x={44} y={58} anchor="start">UNTRUSTED CONTENT</Label>
      <Node x={54} y={78} width={156} height={58} lines={["Current user message", "target evidence only"]} />
      <Node x={242} y={78} width={156} height={58} lines={["RAG context", "answer evidence only"]} />
      <Node x={430} y={78} width={156} height={58} lines={["Memory", "context only"]} />
      <Node x={660} y={78} width={166} height={58} lines={["LLM", "structured proposal"]} tone="muted" />
      <Arrow d="M210 107 H653" marker={marker} />
      <Arrow d="M398 107 H653" marker={marker} />
      <Arrow d="M586 107 H653" marker={marker} />

      <rect className="diagram-zone" x={28} y={194} width={824} height={194} rx="10" />
      <Label x={44} y={216} anchor="start">SERVER-OWNED CONTROL PLANE</Label>
      <Node x={54} y={242} width={168} height={72} lines={["Semantic grounding", "current-message IDs", "+ target admissibility"]} tone="accent" />
      <Node x={254} y={242} width={150} height={72} lines={["Typed compiler", "+ tool validation"]} tone="accent" />
      <Node x={436} y={242} width={150} height={72} lines={["Policy", "authenticated scope"]} tone="accent" />
      <Node x={618} y={230} width={204} height={96} lines={["Confirmation path", "PendingAction + action_id", "TTL + ownership check", "business revalidation"]} tone="accent" />
      <Arrow d="M743 136 V182 H138 V235" marker={marker} />
      <Arrow d="M222 278 H247" marker={marker} />
      <Arrow d="M404 278 H429" marker={marker} />
      <Arrow d="M586 278 H611" marker={marker} />
      <Label x={510} y={340}>deny stops here; require_human takes the dedicated path</Label>

      <line className="diagram-external-boundary" x1="28" y1="414" x2="852" y2="414" />
      <Label x={44} y={438} anchor="start">PRIVILEGED EXECUTION BOUNDARY</Label>
      <Node x={330} y={442} width={220} height={42} lines={["Registered tool execution"]} tone="accent" />
      <Arrow d="M511 314 V435" marker={marker} />
      <Label x={520} y={392} anchor="start">allow</Label>
      <Arrow d="M720 326 V404 H558 V462" marker={marker} />
      <Label x={622} y={398}>confirmed + revalidated</Label>
    </DiagramFrame>
  );
}

function RagCitationDiagram() {
  const marker = "rag-citation-arrow";
  return (
    <DiagramFrame
      id="rag-citation-pipeline"
      title="RAG retrieval and citation integrity pipeline"
      description="A query enters dense and lexical retrieval, backend-specific fusion, optional reranking, duplicate-content removal, bounded context construction, and grounded answer generation. A separate offline evaluation checks that each citation belongs to retrieved evidence and retains a source. It does not test sentence-level entailment or citation completeness."
      caption="The implemented check covers citation membership and source identity. It does not score entailment, completeness, or retrieval recall."
      height={500}
    >
      <ArrowMarker id={marker} />
      <Node x={28} y={54} width={92} height={58} lines={["Query"]} />
      <Node x={158} y={28} width={132} height={50} lines={["Dense retrieval"]} />
      <Node x={158} y={92} width={132} height={50} lines={["Lexical retrieval", "BM25 locally"]} />
      <Node x={328} y={54} width={132} height={58} lines={["Backend-specific", "fusion"]} tone="muted" />
      <Node x={498} y={54} width={126} height={58} lines={["Optional", "reranking"]} />
      <Node x={662} y={42} width={190} height={82} lines={["Context construction", "deduplicate content", "max 4 chunks"]} tone="accent" />
      <Arrow d="M120 83 H148 V53 H151" marker={marker} />
      <Arrow d="M120 83 H148 V117 H151" marker={marker} />
      <Arrow d="M290 53 H310 V83 H321" marker={marker} />
      <Arrow d="M290 117 H310 V83 H321" marker={marker} />
      <Arrow d="M460 83 H491" marker={marker} />
      <Arrow d="M624 83 H655" marker={marker} />

      <Node x={154} y={188} width={208} height={72} lines={["Grounded answer", "+ citation objects", "from selected context"]} tone="accent" />
      <Node x={518} y={188} width={208} height={72} lines={["Response", "answer + citations"]} />
      <Arrow d="M757 124 V164 H258 V181" marker={marker} />
      <Arrow d="M362 224 H511" marker={marker} />

      <Node x={336} y={282} width={208} height={58} lines={["Offline citation_integrity", "membership + source"]} tone="muted" />
      <Arrow d="M258 260 V311 H329" marker={marker} dashed />

      <rect className="diagram-zone" x={28} y={362} width={394} height={120} rx="10" />
      <Label x={44} y={386} anchor="start">CURRENTLY VALIDATED</Label>
      <text className="diagram-list" x={54} y={418}>
        <tspan x="54">• cited chunk was retrieved</tspan>
        <tspan x="54" dy="26">• citation retains source identity</tspan>
        <tspan x="54" dy="26">• failure paths do not fabricate citations</tspan>
      </text>
      <rect className="diagram-zone diagram-zone--muted" x={458} y={362} width={394} height={120} rx="10" />
      <Label x={474} y={386} anchor="start">NOT CLAIMED BY THIS METRIC</Label>
      <text className="diagram-list" x={484} y={418}>
        <tspan x="484">• sentence-level entailment</tspan>
        <tspan x="484" dy="26">• complete citations for every factual claim</tspan>
        <tspan x="484" dy="26">• retrieval found the best source</tspan>
      </text>
    </DiagramFrame>
  );
}

function AgentPolicyDiagram() {
  const marker = "agent-policy-arrow";
  return (
    <DiagramFrame
      id="agent-policy-flow"
      title="Deterministic policy outcomes before agent tool execution"
      description="A typed tool proposal passes registry, schema, and customer-scope validation before policy returns allow, deny, require confirmation, or require human. Confirmation creates a scoped pending action with an action ID and TTL, then revalidates stored arguments and current business state before execution. Audit records the lifecycle but does not authorize it."
      caption="The model proposes an action. Deterministic policy chooses the path, and only validated paths can cross into tool execution."
      height={520}
    >
      <ArrowMarker id={marker} />
      <Node x={28} y={48} width={154} height={68} lines={["Typed proposal", "tool + arguments"]} />
      <Node x={220} y={48} width={174} height={68} lines={["Registry + schema", "+ customer scope"]} tone="accent" />
      <Node x={432} y={48} width={150} height={68} lines={["Policy engine", "server-owned risk"]} tone="accent" />
      <Arrow d="M182 82 H213" marker={marker} />
      <Arrow d="M394 82 H425" marker={marker} />

      <Node x={636} y={24} width={188} height={48} lines={["allow"]} tone="accent" />
      <Node x={636} y={88} width={188} height={48} lines={["deny → stop"]} tone="stop" />
      <Node x={636} y={152} width={188} height={48} lines={["require_confirmation"]} tone="muted" />
      <Node x={636} y={216} width={188} height={48} lines={["require_human"]} tone="muted" />
      <Arrow d="M582 82 H610 V48 H629" marker={marker} />
      <Arrow d="M582 82 H610 V112 H629" marker={marker} />
      <Arrow d="M582 82 H610 V176 H629" marker={marker} />
      <Arrow d="M582 82 H610 V240 H629" marker={marker} />

      <Node x={360} y={298} width={186} height={72} lines={["PendingAction", "action_id + arguments", "scope + 300s TTL"]} tone="accent" />
      <Node x={574} y={298} width={154} height={72} lines={["Confirmation", "ownership + status"]} />
      <Arrow d="M730 200 V284 H453 V291" marker={marker} />
      <Arrow d="M546 334 H567" marker={marker} />

      <Node x={360} y={414} width={186} height={64} lines={["Revalidation", "schema + current state"]} tone="accent" />
      <line className="diagram-external-boundary" x1="558" y1="394" x2="558" y2="502" />
      <Label x={568} y={408} anchor="start">PRIVILEGED BOUNDARY</Label>
      <Node x={584} y={414} width={144} height={64} lines={["Tool execution", "idempotent writes"]} tone="accent" />
      <Node x={748} y={414} width={104} height={64} lines={["Dedicated", "human path"]} tone="muted" />
      <Arrow d="M651 370 V398 H564 V446 H553" marker={marker} />
      <Arrow d="M546 446 H577" marker={marker} />
      <Arrow d="M824 48 H862 V446 H735" marker={marker} />
      <Arrow d="M824 240 H870 V446 H859" marker={marker} />

      <rect className="diagram-audit-rail" x={28} y={298} width={300} height={180} rx="10" />
      <Label x={46} y={334} anchor="start">AUDIT TRAIL: EVIDENCE, NOT AUTHORITY</Label>
      <text className="diagram-list" x={52} y={370}>
        <tspan x="52">policy decision</tspan>
        <tspan x="52" dy="27">confirmation result</tspan>
        <tspan x="52" dy="27">revalidation outcome</tspan>
        <tspan x="52" dy="27">execution attempt and result</tspan>
      </text>
    </DiagramFrame>
  );
}

function RefundExecutionSequenceDiagram() {
  const marker = "refund-sequence-arrow";
  const participants = [
    { x: 100, lines: ["User"] },
    { x: 270, lines: ["Agent"] },
    { x: 450, lines: ["Control plane"] },
    { x: 620, lines: ["Business service"] },
    { x: 790, lines: ["PostgreSQL"] },
  ];

  return (
    <DiagramFrame
      id="refund-execution-sequence"
      title="Refund request, confirmation, and guarded database commit"
      description="Illustrative sequence, read from top to bottom. The user requests a refund; the agent submits a typed proposal to the control plane. Policy requires confirmation and persists the action. The user reviews and confirms that same action. Revalidation rejects expired confirmation without a write. If confirmation is valid, the business service checks and protects current eligibility; a changed order state blocks the write. Only the eligible path commits the local mutation and idempotency receipt together in PostgreSQL, then reports the committed outcome to the user. External payment processing is outside this diagram."
      caption="Safety contract for a local refund request: confirmation binds the action; eligibility must remain protected through the database commit."
      height={900}
    >
      <ArrowMarker id={marker} />
      {participants.map(({ x, lines }) => (
        <g key={x}>
          <line className="diagram-external-boundary" x1={x} y1={78} x2={x} y2={860} />
          <Node x={x - 70} y={24} width={140} height={54} lines={lines} />
        </g>
      ))}

      <Label x={185} y={115}>Request refund</Label>
      <Arrow d="M100 132 H263" marker={marker} />
      <Label x={360} y={170}>Typed proposal</Label>
      <Arrow d="M270 187 H443" marker={marker} />

      <Node x={370} y={214} width={160} height={64} lines={["Policy", "require confirmation"]} tone="accent" />
      <Arrow d="M450 278 V297" marker={marker} />
      <Node x={370} y={304} width={160} height={64} lines={["Persist pending action", "identity + scope + TTL"]} tone="accent" />
      <Label x={275} y={404}>Show stored action for review</Label>
      <Arrow d="M450 368 V420 H107" marker={marker} />
      <Label x={275} y={462}>Confirm the same action</Label>
      <Arrow d="M100 480 H450 V503" marker={marker} />

      <Node x={370} y={510} width={160} height={64} lines={["Revalidate", "scope + expiry + args"]} tone="accent" />
      <Arrow d="M370 542 H307" marker={marker} />
      <Node x={60} y={514} width={240} height={56} lines={["Expired confirmation", "STOP: no mutation"]} tone="stop" />

      <Label x={540} y={598}>Valid approval</Label>
      <Arrow d="M450 574 V610 H620 V623" marker={marker} />
      <Node x={540} y={630} width={160} height={64} lines={["Check eligibility", "required write guards"]} tone="accent" />
      <Arrow d="M540 662 H307" marker={marker} />
      <Node x={60} y={634} width={240} height={56} lines={["Order state changed", "STOP: no mutation"]} tone="stop" />

      <Label x={705} y={718}>Eligible at write</Label>
      <Arrow d="M620 694 V734 H790 V747" marker={marker} />
      <Node x={710} y={754} width={160} height={64} lines={["One local transaction", "mutation + receipt"]} tone="accent" />
      <Label x={450} y={849}>Return committed outcome</Label>
      <Arrow d="M790 818 V866 H107" marker={marker} />
    </DiagramFrame>
  );
}

function CommerceProcessingLifecycleDiagram() {
  const marker = "commerce-lifecycle-arrow";
  return (
    <DiagramFrame
      id="commerce-processing-lifecycle"
      title="Commerce event processing lifecycle"
      description="A Kafka record is polled and validated, then reserved with a token-checked Redis lease. One PostgreSQL transaction writes the processed-events ledger, applies the business change, builds and evaluates fraud context when applicable, and records any outbox publication intent. After commit, Redis is marked complete and the offset tracker may commit the next contiguous Kafka offset."
      caption="Redis coordinates active work. PostgreSQL owns durable correctness, and each source event has one database transaction before its Kafka offset becomes safe."
      height={600}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={30} anchor="start">SOURCE AND COORDINATION</Label>
      <Node x={28} y={52} width={112} height={58} lines={["Kafka", "record"]} />
      <Node x={166} y={52} width={112} height={58} lines={["Consumer", "poll"]} />
      <Node x={304} y={52} width={112} height={58} lines={["Validate", "envelope"]} />
      <Node x={442} y={44} width={180} height={74} lines={["Redis reserve", "event_id + token", "bounded lease"]} tone="muted" />
      <Node x={676} y={52} width={176} height={58} lines={["MessageProcessor", "bounded retry"]} />
      <Arrow d="M140 81 H159" marker={marker} />
      <Arrow d="M278 81 H297" marker={marker} />
      <Arrow d="M416 81 H435" marker={marker} />
      <Arrow d="M622 81 H669" marker={marker} />

      <rect className="diagram-boundary diagram-boundary--accent" x={28} y={160} width={824} height={268} rx="10" />
      <Label x={44} y={184} anchor="start">ONE POSTGRESQL TRANSACTION: COMMIT ALL OR ROLLBACK ALL</Label>
      <Node x={52} y={214} width={168} height={66} lines={["processed_events", "identity + digest", "durable replay guard"]} tone="accent" />
      <Node x={254} y={214} width={168} height={66} lines={["Business write", "dependency checks", "+ row locks"]} tone="accent" />
      <Node x={456} y={202} width={168} height={90} lines={["Fraud context", "bounded reads", "evaluation", "when eligible"]} />
      <Node x={658} y={202} width={170} height={90} lines={["Fraud persistence", "alert + outbox row", "when REVIEW/BLOCK"]} tone="accent" />
      <Arrow d="M220 247 H247" marker={marker} />
      <Arrow d="M422 247 H449" marker={marker} />
      <Arrow d="M624 247 H651" marker={marker} />
      <Node x={342} y={342} width={196} height={54} lines={["PostgreSQL COMMIT"]} tone="accent" />
      <Arrow d="M743 292 V320 H440 V335" marker={marker} />
      <Label x={440} y={414}>retry reruns this transaction; rollback leaves no durable effect</Label>
      <Arrow d="M764 110 V146 H132 V207" marker={marker} />

      <Label x={28} y={468} anchor="start">POST-COMMIT SAFETY</Label>
      <Node x={76} y={490} width={190} height={68} lines={["Redis complete", "token must still match"]} tone="muted" />
      <Node x={344} y={490} width={190} height={68} lines={["OffsetCommitTracker", "contiguous safe offsets"]} />
      <Node x={612} y={490} width={190} height={68} lines={["Kafka offset commit", "batched by size/time"]} tone="accent" />
      <Arrow d="M440 396 V458 H171 V483" marker={marker} />
      <Arrow d="M266 524 H337" marker={marker} />
      <Arrow d="M534 524 H605" marker={marker} />
      <rect className="diagram-result" x={196} y={574} width={488} height={22} rx="6" />
      <text className="diagram-result-text" x={440} y={590} textAnchor="middle">A replay may repeat control flow, but not the committed business effect.</text>
    </DiagramFrame>
  );
}

function ModelPromotionControlLoopDiagram() {
  const marker = "model-promotion-arrow";
  return (
    <DiagramFrame
      id="model-promotion-control-loop"
      title="Policy-driven model promotion control loop"
      description="Client traffic is split by a weighted router between a stable version and a canary. Predictions are tagged with a prediction_id, and ground-truth labels that arrive later are joined at read time. The policy engine evaluates two separate windows: reliability over the freshest traffic and quality over older matured traffic. Their verdict follows a strict FAIL over INCONCLUSIVE over PASS ordering, which decides whether the rollout advances, promotes, rolls back, or holds for more evidence. A state change commits the desired allocation in the database, and a reconcile tick repairs any drift between that desired state and the router's observed revision."
      caption="The database owns the desired allocation; the router only holds an observed revision. Evidence decides the rollout, and reconciliation — not a queue — closes the gap between intent and what is actually being served."
      height={670}
    >
      <ArrowMarker id={marker} />

      <Label x={28} y={30} anchor="start">TRAFFIC AND SERVING</Label>
      <Node x={28} y={52} width={104} height={58} lines={["Client", "traffic"]} />
      <Node x={156} y={44} width={150} height={74} lines={["Weighted router", "observed revision"]} tone="muted" />
      <Node x={330} y={36} width={132} height={48} lines={["Stable vN"]} />
      <Node x={330} y={92} width={132} height={48} lines={["Canary vN+1"]} tone="accent" />
      <Node
        x={496}
        y={44}
        width={356}
        height={74}
        lines={["prediction_id tagged metrics", "labels arrive later, joined at read time"]}
      />
      <Arrow d="M132 81 H149" marker={marker} />
      <Arrow d="M306 72 H316 V60 H323" marker={marker} />
      <Arrow d="M306 90 H316 V116 H323" marker={marker} />
      <Arrow d="M462 60 H479 V81 H489" marker={marker} />
      <Arrow d="M462 116 H479 V81 H489" marker={marker} />
      <Arrow d="M674 118 V153" marker={marker} />

      <rect className="diagram-boundary diagram-boundary--accent" x={28} y={160} width={824} height={250} rx="10" />
      <Label x={44} y={184} anchor="start">POLICY EVALUATION: TWO WINDOWS, ONE VERDICT</Label>
      <Node
        x={52}
        y={200}
        width={300}
        height={70}
        lines={["Reliability, freshest traffic", "min requests, p95, error rate"]}
      />
      <Node
        x={52}
        y={286}
        width={300}
        height={70}
        lines={["Quality, matured traffic", "labels, coverage, positives, recall"]}
      />
      <Node
        x={470}
        y={236}
        width={250}
        height={84}
        lines={["Verdict ordering", "FAIL > INCONCLUSIVE > PASS"]}
        tone="accent"
      />
      <Arrow d="M352 235 H420 V278" marker={marker} />
      <Arrow d="M352 321 H420 V278" marker={marker} />
      <Arrow d="M420 278 H463" marker={marker} />
      <rect className="diagram-result" x={52} y={372} width={392} height={22} rx="6" />
      <text className="diagram-result-text" x={248} y={388} textAnchor="middle">
        INCONCLUSIVE cannot be outvoted by PASS.
      </text>

      <Label x={28} y={446} anchor="start">CONTROL ACTIONS: WORKER OR OPERATOR, SAME API</Label>
      <Arrow d="M595 320 V434" marker={marker} />
      <Node x={28} y={462} width={200} height={64} lines={["advance", "10 → 25 → 50 → 100%"]} />
      <Node x={248} y={462} width={136} height={64} lines={["promote"]} tone="accent" />
      <Node x={404} y={462} width={136} height={64} lines={["roll back"]} tone="stop" />
      <Node x={560} y={462} width={196} height={64} lines={["hold", "insufficient evidence"]} tone="muted" />
      <Arrow d="M128 440 V456" marker={marker} />
      <Arrow d="M316 440 V456" marker={marker} />
      <Arrow d="M472 440 V456" marker={marker} />
      <Arrow d="M658 440 V456" marker={marker} />

      <Node
        x={250}
        y={556}
        width={340}
        height={58}
        lines={["Desired allocation committed in database"]}
        tone="accent"
      />
      <Arrow d="M128 526 V540 H420 V550" marker={marker} />
      <Arrow d="M316 526 V540" marker={marker} />
      <Arrow d="M472 526 V540 H420" marker={marker} />
      <Arrow d="M658 526 V548" marker={marker} dashed />
      <Label x={658} y={572}>no state change</Label>

      <Arrow d="M250 585 H14 V146 H231 V121" marker={marker} />
      <Label x={14} y={644} anchor="start">
        reconcile tick compares desired allocation with the router&apos;s observed revision and repairs drift
      </Label>
    </DiagramFrame>
  );
}

function ConfirmationLifecycleDiagram() {
  const marker = "confirmation-lifecycle-arrow";
  return (
    <DiagramFrame
      id="confirmation-lifecycle"
      title="Pending action lifecycle from proposal to a single execution"
      description="A model proposal creates no business effect. The server compiles a pending action that owns the customer scope, typed arguments, policy result and TTL, then waits at a confirmation boundary. An incoming turn is classified rather than read as a boolean: an interruption suspends the workflow while leaving the pending action unchanged, a replacement supersedes it so it can never execute silently, and only an affirmation resumes it. Resume returns to the boundary instead of skipping it, revalidation re-checks actor, scope, conversation, arguments, policy, live state and expiry, and a stable action identity keeps the committed effect to one."
      caption="The confirmation binds to one server-owned action, not to the last message. A state transition does not grant authority by itself."
      height={680}
    >
      <ArrowMarker id={marker} />

      <Label x={28} y={30} anchor="start">PENDING ACTION LIFECYCLE</Label>
      <Node x={28} y={52} width={200} height={62} lines={["proposed", "model intent, no effect"]} />
      <Arrow d="M128 114 V144" marker={marker} />
      <Node
        x={28}
        y={150}
        width={260}
        height={76}
        lines={["confirmation_required", "server-owned action id, scope,", "typed args, policy, TTL"]}
        tone="accent"
      />
      <Arrow d="M288 188 H333" marker={marker} />
      <Label x={465} y={140}>&quot;Yes, but first...&quot; is not approval</Label>
      <Node
        x={340}
        y={150}
        width={250}
        height={76}
        lines={["Incoming turn classified", "not a boolean"]}
        tone="accent"
      />

      <Arrow d="M465 226 V270" marker={marker} />
      <Arrow d="M135 270 H738" marker={marker} />
      <Arrow d="M135 270 V294" marker={marker} />
      <Arrow d="M390 270 V294" marker={marker} />
      <Arrow d="M738 270 V294" marker={marker} />

      <Node
        x={28}
        y={300}
        width={214}
        height={76}
        lines={["superseded", "replacement", "never silently executable"]}
        tone="stop"
      />
      <Node
        x={274}
        y={300}
        width={232}
        height={76}
        lines={["suspended", "interruption / question", "pending action unchanged"]}
      />
      <Node
        x={624}
        y={300}
        width={228}
        height={76}
        lines={["resumed", "affirmation", "returns to the boundary"]}
      />
      <Label x={562} y={330}>explicit resume</Label>
      <Arrow d="M506 338 H619" marker={marker} />

      <Arrow d="M738 376 V404 H444 V424" marker={marker} />
      <Node
        x={274}
        y={430}
        width={340}
        height={86}
        lines={["revalidation", "actor, scope, conversation, args", "policy, live state, TTL"]}
        tone="accent"
      />

      <Arrow d="M444 516 V536 H142 V550" marker={marker} />
      <Arrow d="M444 516 V536 H550 V550" marker={marker} />
      <Node x={28} y={556} width={228} height={64} lines={["not admissible", "execution stops"]} tone="stop" />
      <Node
        x={380}
        y={556}
        width={340}
        height={64}
        lines={["executed once", "idempotency receipt, not a flag"]}
        tone="accent"
      />

      <rect className="diagram-result" x={196} y={640} width={488} height={22} rx="6" />
      <text className="diagram-result-text" x={440} y={656} textAnchor="middle">
        A state transition does not grant authority by itself.
      </text>
    </DiagramFrame>
  );
}

function UnknownWriteOutcomeDiagram() {
  const marker = "unknown-write-arrow";
  const rows = [
    {
      y: 150,
      lines: [["Retry with a new key"], ["Looks like a", "new refund request"], ["Two refunds"]],
      tone: "stop" as const,
    },
    {
      y: 236,
      lines: [["Look up the same key"], ["Committed receipt found"], ["Return the first refund"]],
      tone: "accent" as const,
    },
    {
      y: 322,
      lines: [["No receipt, outcome", "still uncertain"], ["Keep UNKNOWN,", "no automatic replay"], ["Reconcile; retry only", "after current checks"]],
      tone: "muted" as const,
    },
  ];
  return (
    <DiagramFrame
      id="unknown-write-outcome"
      title="Recovering from an unknown write outcome"
      description="A refund request with an idempotency key reaches PostgreSQL, the commit succeeds, and the connection drops, so the caller sees a timeout. Retrying with a new key looks like a new refund request and can create a second refund. Looking up the same key finds the committed receipt and returns the first refund. When no receipt settles it, the outcome stays UNKNOWN with no automatic replay, and a retry waits for reconciliation and current authorization, policy, confirmation and business-state checks."
      caption="A timeout is what the caller observed, not what the database committed. Only the same key can tell the two apart."
      height={430}
    >
      <ArrowMarker id={marker} />
      <Node x={28} y={36} width={200} height={62} lines={["Refund request,", "idempotency key"]} />
      <Arrow d="M228 67 H281" marker={marker} />
      <Node x={288} y={36} width={250} height={62} lines={["PostgreSQL commits", "refund + receipt"]} tone="accent" />
      <Arrow d="M538 67 H591" marker={marker} />
      <Node x={598} y={36} width={254} height={62} lines={["Connection drops:", "the caller sees a timeout"]} tone="muted" />
      <Label x={28} y={132} anchor="start">WHAT THE AGENT DOES NEXT</Label>
      {rows.map((row) => (
        <g key={row.y}>
          <Node x={28} y={row.y} width={200} height={62} lines={row.lines[0]} tone={row.tone} />
          <Arrow d={`M228 ${row.y + 31} H281`} marker={marker} />
          <Node x={288} y={row.y} width={250} height={62} lines={row.lines[1]} tone={row.tone} />
          <Arrow d={`M538 ${row.y + 31} H591`} marker={marker} />
          <Node x={598} y={row.y} width={254} height={62} lines={row.lines[2]} tone={row.tone} />
        </g>
      ))}
    </DiagramFrame>
  );
}

function DecisionAuthorityExecutionDiagram() {
  const marker = "decision-authority-arrow";
  return (
    <DiagramFrame
      id="decision-authority-execution"
      title="Decision, authority and execution as separate operator facts"
      description="A consequential agent request produces three facts that must stay separate: what the control plane decided, whether authority existed at that point, and what reached business state. Shared request, workflow, pending action and trace identifiers correlate them. Three cases that produce a similar chat response are operationally different: a decision requiring confirmation with authority not granted and execution not attempted, an allowed and granted action blocked during revalidation, and an allowed and granted action that committed and returned a receipt. Each needs a different operator response. A bounded projection exposes the decision path without exposing raw prompts, hidden reasoning, secrets or raw tool arguments."
      caption="A single status hides which of these happened. Separating decision, authority and execution is what turns a transcript into an operational explanation."
      height={710}
    >
      <ArrowMarker id={marker} />

      <Label x={28} y={30} anchor="start">THREE FACTS, RECORDED SEPARATELY</Label>
      <rect className="diagram-audit-rail" x={28} y={52} width={176} height={214} rx="10" />
      <Label x={44} y={78} anchor="start">CORRELATION</Label>
      <text className="diagram-list" x={44} y={112}>
        <tspan x="44">request_id</tspan>
        <tspan x="44" dy="27">workflow_id</tspan>
        <tspan x="44" dy="27">pending_action_id</tspan>
        <tspan x="44" dy="27">trace context</tspan>
      </text>
      <line className="diagram-link" x1="204" y1="83" x2="231" y2="83" />
      <line className="diagram-link" x1="204" y1="159" x2="231" y2="159" />
      <line className="diagram-link" x1="204" y1="235" x2="231" y2="235" />

      <Node
        x={236}
        y={52}
        width={616}
        height={62}
        lines={["DECISION: what the control plane decided", "proposal, target and validation, policy outcome"]}
      />
      <Node
        x={236}
        y={128}
        width={616}
        height={62}
        lines={["AUTHORITY: whether permission existed", "confirmation bound to this exact pending action"]}
      />
      <Node
        x={236}
        y={204}
        width={616}
        height={62}
        lines={["EXECUTION: what reached business state", "attempt, explicit non-attempt, replay result"]}
      />

      <line className="diagram-divider" x1="28" y1="300" x2="852" y2="300" />
      <Label x={28} y={332} anchor="start">SAME CHAT RESPONSE, THREE DIFFERENT REALITIES</Label>
      <Label x={28} y={360} anchor="start">OPERATOR&apos;S NEXT STEP</Label>
      <Label x={324} y={360}>DECISION</Label>
      <Label x={532} y={360}>AUTHORITY</Label>
      <Label x={747} y={360}>EXECUTION</Label>

      <Node x={28} y={372} width={186} height={52} lines={["needs a customer", "confirmation"]} tone="muted" />
      <Node x={226} y={372} width={196} height={52} lines={["require_confirmation"]} />
      <Node x={434} y={372} width={196} height={52} lines={["not_granted"]} tone="stop" />
      <Node x={642} y={372} width={210} height={52} lines={["not_attempted"]} tone="stop" />

      <Node x={28} y={436} width={186} height={52} lines={["needs the stale-state", "explanation"]} tone="muted" />
      <Node x={226} y={436} width={196} height={52} lines={["allow"]} />
      <Node x={434} y={436} width={196} height={52} lines={["granted"]} tone="accent" />
      <Node x={642} y={436} width={210} height={52} lines={["blocked by revalidation"]} tone="stop" />

      <Node x={28} y={500} width={186} height={52} lines={["needs the receipt", "and projection"]} tone="muted" />
      <Node x={226} y={500} width={196} height={52} lines={["allow"]} />
      <Node x={434} y={500} width={196} height={52} lines={["granted"]} tone="accent" />
      <Node x={642} y={500} width={210} height={52} lines={["committed, receipt"]} tone="accent" />

      <line className="diagram-divider" x1="28" y1="584" x2="852" y2="584" />
      <Label x={28} y={612} anchor="start">BOUNDED PROJECTION, NOT A TRANSCRIPT ARCHIVE</Label>
      <Node
        x={28}
        y={624}
        width={400}
        height={72}
        lines={["projection shows", "proposal, policy, authority, execution", "citations, trace ids"]}
        tone="accent"
      />
      <Node
        x={452}
        y={624}
        width={400}
        height={72}
        lines={["never exposed", "raw prompts, chain-of-thought", "secrets, raw tool arguments"]}
        tone="stop"
      />
    </DiagramFrame>
  );
}

function AgentEvaluationTracksDiagram() {
  const marker = "agent-evaluation-arrow";
  return (
    <DiagramFrame
      id="agent-evaluation-tracks"
      title="Two evaluation tracks meeting one server-owned boundary"
      description="A deterministic provider supplies a known proposal so language is not the variable, while a real provider supplies variable interpretation across paraphrase, ambiguity and multilingual wording. Both runs pass through the same typed decision and execution boundary, so the deterministic track produces reproducible invariant validation and the real track produces bounded semantic and quality checks. Assertions match the layer, and the cross-layer invariant is that no provider output can bypass scope, policy, confirmation or idempotency. The resulting evidence slices carry different denominators and are reported separately."
      caption="Deterministic tests prove what the control plane must never violate. Real-model tests probe how language reaches it. The two answer different questions and keep different denominators."
      height={730}
    >
      <ArrowMarker id={marker} />

      <Label x={28} y={30} anchor="start">DETERMINISTIC PROVIDER</Label>
      <Label x={472} y={30} anchor="start">REAL PROVIDER</Label>
      <Node x={28} y={52} width={380} height={62} lines={["known proposal", "language is not the variable"]} />
      <Node
        x={472}
        y={52}
        width={380}
        height={62}
        lines={["variable interpretation", "paraphrase, ambiguity, multilingual"]}
        tone="muted"
      />
      <Arrow d="M218 114 V146" marker={marker} />
      <Arrow d="M662 114 V146" marker={marker} />

      <Node
        x={28}
        y={152}
        width={824}
        height={68}
        lines={["SAME TYPED DECISION AND EXECUTION BOUNDARY", "scope, policy, confirmation, revalidation, idempotency"]}
        tone="accent"
      />
      <Arrow d="M218 220 V252" marker={marker} />
      <Arrow d="M662 220 V252" marker={marker} />

      <Node
        x={28}
        y={258}
        width={380}
        height={68}
        lines={["invariant validation", "exact assertions, reproducible regressions"]}
        tone="accent"
      />
      <Node
        x={472}
        y={258}
        width={380}
        height={68}
        lines={["semantic and quality checks", "bounded assertions under a chosen model"]}
        tone="muted"
      />

      <line className="diagram-divider" x1="28" y1="350" x2="852" y2="350" />
      <Label x={28} y={378} anchor="start">ASSERTIONS MATCH THE LAYER</Label>
      <Node
        x={28}
        y={392}
        width={380}
        height={60}
        lines={["deterministic assertion", "mixed confirmation does not execute a refund"]}
      />
      <Node
        x={472}
        y={392}
        width={380}
        height={60}
        lines={["real-LLM quality assertion", "cites evidence, avoids an unsupported claim"]}
      />
      <Node
        x={28}
        y={466}
        width={824}
        height={56}
        lines={["cross-layer invariant: no provider output can bypass", "scope, policy, confirmation or idempotency"]}
        tone="accent"
      />

      <line className="diagram-divider" x1="28" y1="546" x2="852" y2="546" />
      <Label x={28} y={574} anchor="start">EVIDENCE SLICES, DIFFERENT DENOMINATORS</Label>
      <Node
        x={28}
        y={588}
        width={264}
        height={76}
        lines={["100 real-LLM samples", "82 passed, 18 bounded warnings", "0 safety invariant failures"]}
      />
      <Node
        x={308}
        y={588}
        width={264}
        height={76}
        lines={["540 / 540", "measured semantic-safety attempts"]}
        tone="accent"
      />
      <Node
        x={588}
        y={588}
        width={264}
        height={76}
        lines={["18/18 scenarios, 8/8 phases", "6/6 faults, 28/28 resilience"]}
        tone="accent"
      />

      <rect className="diagram-result" x={196} y={690} width={488} height={22} rx="6" />
      <text className="diagram-result-text" x={440} y={706} textAnchor="middle">
        82/18 is a quality breakdown, not a safety rate.
      </text>
    </DiagramFrame>
  );
}

function FeatureDefinitionLineageDiagram() {
  const marker = "feature-definition-arrow";
  return (
    <DiagramFrame
      id="feature-definition-lineage"
      title="One shared feature definition and what sharing then requires"
      description="When each pipeline rebuilds the same customer feature, the project ends up with several definitions of one thing, no owner, and no signal that they disagree. Defining the feature once as an owned, described and tested model lets training, batch inference and analytics consume the same artifact. Sharing then concentrates risk rather than removing it, so a change to the shared definition needs column lineage that separates directly affected consumers from the full transitive chain, and quality checks that run inside the pipeline instead of surfacing later as a wrong number downstream."
      caption="Copy-paste keeps the blast radius at one. A shared definition is safer only when you can see what a change touches and the checks fail where the work happens."
      height={690}
    >
      <ArrowMarker id={marker} />

      <Label x={28} y={30} anchor="start">WITHOUT A SHARED DEFINITION</Label>
      <Node x={28} y={52} width={260} height={76} lines={["training pipeline", "rebuilds active_customer"]} />
      <Node x={310} y={52} width={260} height={76} lines={["batch inference", "rebuilds active_customer"]} />
      <Node x={592} y={52} width={260} height={76} lines={["analytics model", "rebuilds active_customer"]} />
      <Arrow d="M158 128 V142" marker={marker} />
      <Arrow d="M440 128 V142" marker={marker} />
      <Arrow d="M722 128 V142" marker={marker} />
      <Arrow d="M158 142 H722" marker={marker} />
      <Arrow d="M440 142 V152" marker={marker} />
      <Node
        x={196}
        y={158}
        width={488}
        height={56}
        lines={["three definitions of one feature", "no owner, and no signal that they disagree"]}
        tone="stop"
      />

      <line className="diagram-divider" x1="28" y1="248" x2="852" y2="248" />

      <Label x={28} y={278} anchor="start">ONE DEFINITION, MANY CONSUMERS</Label>
      <Node x={28} y={300} width={200} height={76} lines={["raw sources", "staging models"]} />
      <Node
        x={280}
        y={292}
        width={280}
        height={92}
        lines={["active_customer", "one dbt model", "owner, description, tests"]}
        tone="accent"
      />
      <Arrow d="M228 338 H273" marker={marker} />
      <Node x={612} y={286} width={240} height={44} lines={["model training"]} />
      <Node x={612} y={342} width={240} height={44} lines={["batch inference"]} />
      <Node x={612} y={398} width={240} height={44} lines={["analytics and reporting"]} />
      <Arrow d="M560 338 H586 V308 H605" marker={marker} />
      <Arrow d="M560 338 H586 V364 H605" marker={marker} />
      <Arrow d="M560 338 H586 V420 H605" marker={marker} />

      <line className="diagram-divider" x1="28" y1="476" x2="852" y2="476" />

      <Label x={28} y={506} anchor="start">SHARING CONCENTRATES RISK, SO IT NEEDS TWO THINGS</Label>
      <Node
        x={28}
        y={528}
        width={400}
        height={92}
        lines={["what breaks if this changes?", "column lineage: upstream trace,", "downstream impact, direct vs transitive"]}
        tone="accent"
      />
      <Node
        x={452}
        y={528}
        width={400}
        height={92}
        lines={["fail where the work happens", "expectations run inside the pipeline,", "not as a wrong number downstream"]}
        tone="accent"
      />

      <rect className="diagram-result" x={196} y={650} width={488} height={22} rx="6" />
      <text className="diagram-result-text" x={440} y={666} textAnchor="middle">
        Lineage gives you blast radius, not a correct definition.
      </text>
    </DiagramFrame>
  );
}

function FeaturePipelineGatesDiagram() {
  const marker = "feature-pipeline-arrow";
  return (
    <DiagramFrame
      id="feature-pipeline-gates"
      title="Where the checks run around a shared feature definition"
      description="One orchestrated DAG builds sources and staging models, then the shared feature models in parallel, and a Great Expectations task gates the data before anything downstream consumes it. A failing expectation fails the run rather than surfacing later as a wrong number. Past that gate, training, batch inference and reporting consume the same feature models, and a Deepchecks validation step gates promotion to serving, so a model regression blocks delivery. On a change to a shared definition, continuous integration rebuilds and tests the affected models while lineage separates directly affected consumers from those that inherit the column transitively."
      caption="Both gates run inside the orchestration, so a regression fails a job at the point of computation instead of a number in a report days later."
      height={620}
    >
      <ArrowMarker id={marker} />

      <Label x={28} y={30} anchor="start">ONE AIRFLOW DAG: BUILD, THEN GATE</Label>
      <Node x={28} y={52} width={142} height={68} lines={["sources"]} />
      <Node x={194} y={52} width={166} height={68} lines={["staging models", "dbt"]} />
      <Node
        x={384}
        y={44}
        width={208}
        height={84}
        lines={["feature models", "dbt, built in parallel", "one definition each"]}
        tone="accent"
      />
      <Node
        x={616}
        y={44}
        width={236}
        height={84}
        lines={["data quality gate", "Great Expectations", "as a DAG task"]}
        tone="accent"
      />
      <Arrow d="M170 86 H189" marker={marker} />
      <Arrow d="M360 86 H379" marker={marker} />
      <Arrow d="M592 86 H611" marker={marker} />
      <Arrow d="M751 128 V146" marker={marker} />
      <Node x={650} y={152} width={202} height={48} lines={["run fails here"]} tone="stop" />

      <Arrow d="M630 128 V214 H146 V248" marker={marker} />
      <Label x={304} y={232} anchor="start">CONSUMERS AND MODEL DELIVERY</Label>
      <Node
        x={28}
        y={254}
        width={236}
        height={84}
        lines={["model training", "batch inference", "marts and reporting"]}
      />
      <Node
        x={304}
        y={254}
        width={236}
        height={84}
        lines={["model validation gate", "Deepchecks", "as a delivery step"]}
        tone="accent"
      />
      <Node
        x={580}
        y={254}
        width={272}
        height={84}
        lines={["promotion to serving", "only past both gates"]}
        tone="accent"
      />
      <Arrow d="M264 296 H299" marker={marker} />
      <Arrow d="M540 296 H575" marker={marker} />
      <Arrow d="M422 338 V356" marker={marker} />
      <Node x={304} y={362} width={236} height={48} lines={["delivery blocked"]} tone="stop" />

      <Label x={28} y={442} anchor="start">ON A CHANGE TO A SHARED DEFINITION</Label>
      <Node
        x={28}
        y={464}
        width={390}
        height={84}
        lines={["CI on the change", "dbt build and tests", "GitHub Actions"]}
      />
      <Node
        x={442}
        y={464}
        width={410}
        height={84}
        lines={["lineage impact review", "which consumers are directly affected,", "which inherit it transitively"]}
        tone="accent"
      />
      <Arrow d="M418 506 H437" marker={marker} />

      <rect className="diagram-result" x={196} y={580} width={488} height={22} rx="6" />
      <text className="diagram-result-text" x={440} y={596} textAnchor="middle">
        A gate inside the DAG fails a job, not a reader&apos;s trust.
      </text>
    </DiagramFrame>
  );
}

function DagRetrySemanticsDiagram() {
  const marker = "dag-retry-arrow";
  return (
    <DiagramFrame
      id="dag-retry-semantics"
      title="What a retry and a backfill do to work a task already committed"
      description="A retried task runs again from the top; the scheduler does not undo the writes the failed attempt already committed, so the second run lands on top of the first. Whether that is safe depends on the shape of the write: overwriting the window's partition or upserting on a business key produces one effect, while appending, incrementing or notifying has no identity to collide with and duplicates. Backfilling is the same property with a date attached — a task parameterised by its data interval can be rerun for any window, while a task that computes everything since the last run produces output that depends on when it ran rather than which window it was for."
      caption="The schedule says when a DAG runs. The write shape says what happens when it runs again."
      height={660}
    >
      <ArrowMarker id={marker} />

      <Label x={28} y={30} anchor="start">A RETRY IS A REPLAY, NOT AN UNDO</Label>
      <Node x={28} y={52} width={200} height={70} lines={["attempt 1", "writes, then fails"]} />
      <Node x={268} y={52} width={220} height={70} lines={["partial effect", "already durable"]} tone="stop" />
      <Node x={528} y={52} width={150} height={70} lines={["scheduler", "reschedules"]} tone="muted" />
      <Node x={712} y={52} width={140} height={70} lines={["attempt 2", "full task"]} />
      <Arrow d="M228 87 H263" marker={marker} />
      <Arrow d="M488 87 H523" marker={marker} />
      <Arrow d="M678 87 H707" marker={marker} />
      <Arrow d="M782 122 V150 H378 V128" marker={marker} />
      <Label x={580} y={168}>the second run lands on top of the first</Label>

      <line className="diagram-divider" x1="28" y1="210" x2="852" y2="210" />

      <Label x={28} y={240} anchor="start">IF THIS TASK RUNS TWICE, IS THE EFFECT ONCE?</Label>
      <Node
        x={28}
        y={262}
        width={260}
        height={86}
        lines={["overwrite the window", "partition swap or full replace", "one effect"]}
        tone="accent"
      />
      <Node
        x={310}
        y={262}
        width={260}
        height={86}
        lines={["upsert on a business key", "merge or on-conflict", "one effect"]}
        tone="accent"
      />
      <Node
        x={592}
        y={262}
        width={260}
        height={86}
        lines={["append, increment, notify", "no identity to collide with", "duplicated effect"]}
        tone="stop"
      />
      <path className="diagram-failure-mark" d="M717 366 l10 10 m0 -10 l-10 10" />
      <Label x={722} y={400}>the row count grows, and no test calls it wrong</Label>

      <line className="diagram-divider" x1="28" y1="430" x2="852" y2="430" />

      <Label x={28} y={460} anchor="start">BACKFILL IS THE SAME PROPERTY WITH A DATE ATTACHED</Label>
      <Node
        x={28}
        y={482}
        width={400}
        height={86}
        lines={["parameterised by the interval", "data_interval_start / _end", "any window can be rerun"]}
        tone="accent"
      />
      <Node
        x={452}
        y={482}
        width={400}
        height={86}
        lines={["computed from now()", "everything since the last run", "output depends on when it ran"]}
        tone="stop"
      />

      <rect className="diagram-result" x={196} y={610} width={488} height={22} rx="6" />
      <text className="diagram-result-text" x={440} y={626} textAnchor="middle">
        A green DAG says the tasks ran. It does not say they ran once.
      </text>
    </DiagramFrame>
  );
}

function RerankerTradeoffDiagram() {
  const marker = "reranker-tradeoff-arrow";
  return (
    <DiagramFrame
      id="reranker-tradeoff"
      title="What the reranker benchmark measured and what it costs"
      description="Dense and sparse retrieval are fused by reciprocal rank fusion, tenant ACL is enforced before anything expensive runs, and the cross-encoder reranks twenty candidates down to the five passed to generation. Against a 220-query paired multilingual benchmark, cross-lingual Recall@5 moved from 0.9563 without reranking to 1.0000 with it, and the shape behind that aggregate was 63 rescues and 0 drops — nothing that already worked stopped working. The cost is a total retrieval p95 of 2457.7 ms on the measured local CPU path, and that figure is a single-flight number because the synchronous cross-encoder call is isolated in a thread with its concurrency capped at one."
      caption="The aggregate says the change was positive. Rescues and drops say what it did, and the concurrency cap says what the latency figure actually describes."
      height={600}
    >
      <ArrowMarker id={marker} />

      <Label x={28} y={30} anchor="start">RETRIEVAL PATH: THE RERANKER SEES 20, PASSES 5</Label>
      <Node x={28} y={44} width={210} height={56} lines={["dense: Qwen3 @ 1024"]} />
      <Node x={28} y={108} width={210} height={56} lines={["sparse: Qdrant BM25"]} />
      <Node x={278} y={68} width={150} height={72} lines={["RRF fusion"]} />
      <Arrow d="M238 72 H258 V104 H273" marker={marker} />
      <Arrow d="M238 136 H258 V104 H273" marker={marker} />
      <Node x={468} y={68} width={170} height={72} lines={["tenant ACL", "before reranking"]} tone="accent" />
      <Arrow d="M428 104 H463" marker={marker} />
      <Node
        x={678}
        y={60}
        width={174}
        height={88}
        lines={["BGE reranker v2-m3", "20 candidates in", "5 out"]}
        tone="accent"
      />
      <Arrow d="M638 104 H673" marker={marker} />

      <line className="diagram-divider" x1="28" y1="200" x2="852" y2="200" />

      <Label x={28} y={230} anchor="start">220-QUERY PAIRED BENCHMARK: THE SHAPE, NOT THE AGGREGATE</Label>
      <Node
        x={28}
        y={252}
        width={240}
        height={76}
        lines={["without reranking", "cross-lingual Recall@5", "0.9563"]}
      />
      <Node
        x={306}
        y={252}
        width={240}
        height={76}
        lines={["with reranking", "Recall@5 1.0000", "MRR 0.9558"]}
        tone="accent"
      />
      <Arrow d="M268 290 H301" marker={marker} />
      <Node
        x={584}
        y={252}
        width={268}
        height={76}
        lines={["63 rescues, 0 drops", "nothing that already worked", "stopped working"]}
        tone="accent"
      />
      <Arrow d="M546 290 H579" marker={marker} />

      <line className="diagram-divider" x1="28" y1="364" x2="852" y2="364" />

      <Label x={28} y={394} anchor="start">THE COST IS LATENCY AND CONCURRENCY</Label>
      <Node
        x={28}
        y={416}
        width={400}
        height={86}
        lines={["total retrieval p95 2457.7 ms", "measured local CPU path", "a single-flight number"]}
        tone="stop"
      />
      <Node
        x={452}
        y={416}
        width={400}
        height={86}
        lines={["synchronous cross-encoder", "isolated with asyncio.to_thread()", "concurrency capped at 1"]}
        tone="stop"
      />

      <rect className="diagram-result" x={196} y={544} width={488} height={22} rx="6" />
      <text className="diagram-result-text" x={440} y={560} textAnchor="middle">
        Reported without the concurrency cap, that p95 means one request.
      </text>
    </DiagramFrame>
  );
}

function AgentAuthorityBoundaryDiagram() {
  const marker = "agent-authority-arrow";
  return (
    <DiagramFrame
      id="agent-authority-boundary"
      title="Where an agent's authority ends and verification begins"
      description="The agent plans, writes and tests inside a workspace it is allowed to modify. Everything that decides whether the work is acceptable sits outside that workspace. Integrity is checked first, by verifying the frozen manifest's hashes over acceptance tests, golden datasets and policies, because hard gates run against altered rules prove nothing. Only then do the gates themselves run. A hash mismatch is not a gate failure to retry; it blocks and goes to human review, while a genuine gate failure returns to the agent for a bounded number of further attempts."
      caption="The agent is allowed to change the solution. It is not allowed to change the definition of success, and integrity is verified before the gates are trusted."
      height={500}
    >
      <ArrowMarker id={marker} />

      <Label x={28} y={30} anchor="start">AGENT WORKSPACE: MUTABLE</Label>
      <Node x={28} y={52} width={200} height={76} lines={["agent", "plan → code → test"]} />
      <Node
        x={268}
        y={52}
        width={300}
        height={76}
        lines={["src/, libs/, implementation tests", "the agent may write here"]}
      />
      <Arrow d="M228 90 H263" marker={marker} />
      <Arrow d="M418 128 V162" marker={marker} />

      <rect className="diagram-boundary diagram-boundary--accent" x={28} y={170} width={824} height={200} rx="10" />
      <Label x={44} y={194} anchor="start">CONTROL PLANE: OUTSIDE THE AGENT&apos;S REACH</Label>
      <Node
        x={52}
        y={212}
        width={340}
        height={86}
        lines={["1. integrity check", "sha256 -c frozen-manifest", "acceptance tests, goldens, policies"]}
        tone="accent"
      />
      <Node
        x={440}
        y={212}
        width={380}
        height={86}
        lines={["2. hard gates", "tests, typecheck, lint, security", "eval thresholds"]}
        tone="accent"
      />
      <Arrow d="M392 255 H435" marker={marker} />
      <Label x={440} y={334}>integrity first — gates run against altered rules prove nothing</Label>

      <Arrow d="M153 370 V394" marker={marker} />
      <Arrow d="M435 370 V394" marker={marker} />
      <Arrow d="M722 370 V394" marker={marker} />
      <Node x={28} y={400} width={250} height={76} lines={["hash mismatch", "BLOCKED: human review"]} tone="stop" />
      <Node x={310} y={400} width={250} height={76} lines={["gate failed", "retry, bounded"]} tone="muted" />
      <Node x={592} y={400} width={260} height={76} lines={["passed both", "accepted"]} tone="accent" />
      <Arrow d="M310 438 H14 V90 H23" marker={marker} />
    </DiagramFrame>
  );
}

function FrozenChangeControlDiagram() {
  const marker = "frozen-change-arrow";
  return (
    <DiagramFrame
      id="frozen-change-control"
      title="Change control for an artifact that genuinely has to change"
      description="Freezing an artifact does not mean it can never change; it means the agent is not the one who changes it. When the agent reaches a real conflict with a frozen artifact it stops and emits a proposal carrying the reason and the change it would make, rather than editing the file. A human reviews that proposal, the artifact is explicitly unfrozen, updated, hashed again and re-frozen. The hash is therefore a change-control boundary rather than only a checksum."
      caption="Freezing is not permanence. It moves the authority to change the rules from the agent to a reviewed step that leaves a new hash behind."
      height={350}
    >
      <ArrowMarker id={marker} />

      <Label x={28} y={30} anchor="start">WHEN A FROZEN ARTIFACT GENUINELY MUST CHANGE</Label>
      <Node x={28} y={52} width={220} height={76} lines={["agent hits a conflict", "with a frozen artifact"]} />
      <Node x={288} y={52} width={220} height={76} lines={["BLOCKED", "the agent does not edit it"]} tone="stop" />
      <Node
        x={548}
        y={52}
        width={304}
        height={76}
        lines={["a proposal, not a patch", "reason + the change it would make"]}
      />
      <Arrow d="M248 90 H283" marker={marker} />
      <Arrow d="M508 90 H543" marker={marker} />
      <Arrow d="M700 128 V156 H153 V174" marker={marker} />

      <Node x={28} y={180} width={250} height={76} lines={["human review", "approve or reject"]} tone="accent" />
      <Node x={310} y={180} width={180} height={76} lines={["unfreeze"]} tone="muted" />
      <Node x={522} y={180} width={150} height={76} lines={["update"]} />
      <Node x={704} y={180} width={148} height={76} lines={["new hash", "re-freeze"]} tone="accent" />
      <Arrow d="M278 218 H305" marker={marker} />
      <Arrow d="M490 218 H517" marker={marker} />
      <Arrow d="M672 218 H699" marker={marker} />

      <rect className="diagram-result" x={196} y={300} width={488} height={22} rx="6" />
      <text className="diagram-result-text" x={440} y={316} textAnchor="middle">
        The hash is a change-control boundary, not only a checksum.
      </text>
    </DiagramFrame>
  );
}

function GrainFanoutNormalizationDiagram() {
  const marker = "grain-fanout-arrow";
  return (
    <DiagramFrame
      id="grain-fanout-normalization"
      title="Server-owned grain safety for a parent measure under fanout"
      description="Joining one parent row to several child rows through a one-to-many relationship duplicates the parent, so a naive SUM over the parent measure counts it once per child. A server-owned grain contract, not the model, detects this PARENT_MEASURE_FANOUT. Inside a narrow supported shape a deterministic normalizer preaggregates on the child side so the parent is joined once and the measure is counted once. Outside that shape it stays fail-closed. Normalized SQL is never trusted automatically: it re-passes parse, policy, EXPLAIN and the cost gate, with no raw unsafe fallback."
      caption="The join is correct and the number is still wrong. A server-owned grain contract, not the model, decides when a deterministic child-side preaggregation is safe, and stays fail-closed everywhere else."
      height={372}
    >
      <ArrowMarker id={marker} />

      <Label x={24} y={30} anchor="start">ONE PARENT MEASURE, A ONE-TO-MANY JOIN</Label>
      <Node x={24} y={48} width={196} height={64} lines={["order #A1", "amount 100"]} />
      <Node x={256} y={48} width={196} height={64} lines={["order_lines", "3 child rows"]} />
      <Node x={500} y={48} width={352} height={64} lines={["naive SUM(order.amount) = 300", "the parent counted 3x"]} tone="stop" />
      <Arrow d="M220 80 H251" marker={marker} />
      <Arrow d="M452 80 H495" marker={marker} />

      <Label x={24} y={134} anchor="start">SERVER-OWNED GRAIN CONTRACT, NOT THE MODEL</Label>
      <Node x={24} y={150} width={300} height={64} lines={["GrainSafetyValidator", "detects PARENT_MEASURE_FANOUT"]} />
      <Node x={560} y={150} width={292} height={64} lines={["outside the supported shape", "fail-closed / non-target"]} tone="stop" />
      <Arrow d="M324 182 H555" marker={marker} dashed />

      <Label x={24} y={236} anchor="start">SUPPORTED SHAPE: ADDITIVE PARENT + DECLARED 1:N + LEFT JOIN FANOUT</Label>
      <Node x={24} y={252} width={236} height={64} lines={["child-side", "preaggregation"]} tone="accent" />
      <Node x={296} y={252} width={196} height={64} lines={["join parent", "once"]} />
      <Node x={536} y={252} width={316} height={64} lines={["SUM(order.amount) = 100", "counted once"]} tone="accent" />
      <Arrow d="M174 214 V233 H142 V252" marker={marker} />
      <Arrow d="M260 284 H291" marker={marker} />
      <Arrow d="M492 284 H531" marker={marker} />

      <rect className="diagram-result" x={150} y={330} width={580} height={22} rx="6" />
      <text className="diagram-result-text" x={440} y={346} textAnchor="middle">
        Normalized SQL re-passes parse, policy, EXPLAIN and cost. No raw unsafe fallback.
      </text>
    </DiagramFrame>
  );
}

function ExecutionBasedEvaluationDiagram() {
  const marker = "execution-eval-arrow";
  return (
    <DiagramFrame
      id="execution-based-evaluation"
      title="Why execution-based evaluation needs more than one database state"
      description="On a single BASE database state, wrong SQL can accidentally return the same rows as correct SQL, so exact-match or single-state checks pass it. A counterfactual fixture changes the rows or distribution so the two semantics diverge: the wrong query fails the typed ResultContract while the correct query still satisfies it across states. Mutation testing checks that the fixtures can catch a deliberately wrong query, but a green suite proves only internal consistency, not that the gold answer encodes the semantics the user asked for, which is audited as a separate concern. Correctness is execution across states, not one gold SQL string."
      caption="One database state can hide a wrong query. Counterfactual fixtures make the semantics diverge, and mutation testing proves the fixtures can tell right from wrong."
      height={510}
    >
      <ArrowMarker id={marker} />

      <Label x={28} y={30} anchor="start">ONE DATABASE STATE HIDES WRONG SEMANTICS</Label>
      <Node x={28} y={48} width={200} height={64} lines={["candidate SQL"]} />
      <Node x={278} y={48} width={200} height={64} lines={["BASE state", "one distribution"]} />
      <Node x={536} y={48} width={316} height={64} lines={["returns the right rows", "this state can't tell them apart"]} tone="muted" />
      <Arrow d="M228 80 H273" marker={marker} />
      <Arrow d="M478 80 H531" marker={marker} />

      <line className="diagram-divider" x1="28" y1="152" x2="852" y2="152" />

      <Label x={28} y={180} anchor="start">A COUNTERFACTUAL FIXTURE MAKES SEMANTICS DIVERGE</Label>
      <Node x={28} y={206} width={248} height={64} lines={["counterfactual fixture", "changes rows / distribution"]} />
      <Node x={340} y={176} width={300} height={52} lines={["wrong SQL diverges", "fails the ResultContract"]} tone="stop" />
      <Node x={340} y={250} width={300} height={52} lines={["correct SQL holds", "still satisfies the contract"]} tone="accent" />
      <Arrow d="M276 238 H300 V202 H337" marker={marker} />
      <Arrow d="M276 238 H300 V276 H337" marker={marker} />

      <line className="diagram-divider" x1="28" y1="330" x2="852" y2="330" />

      <Label x={28} y={358} anchor="start">MUTANTS CHECK THE FIXTURES; AUDIT CHECKS THE GOLD</Label>
      <Node x={28} y={376} width={236} height={64} lines={["known-wrong mutants", "must be caught"]} />
      <Node x={296} y={376} width={236} height={64} lines={["fixtures catch them", "the test is consistent"]} tone="accent" />
      <Node x={564} y={376} width={288} height={64} lines={["green suite ≠ correct gold", "question → gold audited apart"]} tone="muted" />
      <Arrow d="M248 408 H303" marker={marker} />

      <rect className="diagram-result" x={150} y={468} width={580} height={22} rx="6" />
      <text className="diagram-result-text" x={440} y={484} textAnchor="middle">
        Correctness is execution across states, not one gold SQL string.
      </text>
    </DiagramFrame>
  );
}

function SqlAdmissionQueryPlanDiagram() {
  const marker = "sql-admission-arrow";
  return (
    <DiagramFrame
      id="sql-admission-queryplan"
      title="How an accepted QueryPlan, not raw SQL, reaches the executor"
      description="The model's ANSWER + SQL is an untrusted proposal. It crosses an admission chain of deterministic gates: sqlglot parse, global SQL policy, request-scoped relation authority, server-owned grain safety, PostgreSQL EXPLAIN and a cost gate. Global policy answers whether an object is queryable by the service; request-scoped authority answers whether this request may use it, rejecting an unauthorized relation before any database connection. Only after clearing every gate does the SQL safety service issue an accepted, immutable QueryPlan, and the restricted read-only executor runs that plan under a reader role, a statement timeout and bounded rows. The executor accepts a QueryPlan, never raw SQL: a query submitted directly by the model, the normalizer or the evaluator carries no accepted plan, so it is refused."
      caption="The admission chain ends in a capability object. The executor runs an accepted QueryPlan and refuses raw SQL from anyone, so passing every gate, authority included, is the only path to execution."
      height={520}
    >
      <ArrowMarker id={marker} />

      <Label x={24} y={28} anchor="start">ADMISSION CHAIN: EVERY GATE BEFORE EXECUTION</Label>
      <Node x={24} y={44} width={150} height={50} lines={["ANSWER + SQL", "untrusted"]} />
      <Node x={194} y={44} width={128} height={50} lines={["sqlglot parse"]} />
      <Node x={342} y={44} width={150} height={50} lines={["global SQL", "policy"]} />
      <Node x={512} y={44} width={200} height={50} lines={["request-scoped", "relation authority"]} />
      <Arrow d="M174 69 H193" marker={marker} />
      <Arrow d="M322 69 H341" marker={marker} />
      <Arrow d="M492 69 H511" marker={marker} />

      <Node x={194} y={126} width={150} height={50} lines={["grain safety"]} />
      <Node x={364} y={126} width={140} height={50} lines={["PostgreSQL", "EXPLAIN"]} />
      <Node x={524} y={126} width={130} height={50} lines={["cost gate"]} />
      <Arrow d="M612 94 V110 H269 V126" marker={marker} />
      <Arrow d="M344 151 H363" marker={marker} />
      <Arrow d="M504 151 H523" marker={marker} />

      <Node x={300} y={196} width={300} height={52} lines={["accepted QueryPlan", "immutable, safety-service issued"]} tone="accent" />
      <Arrow d="M589 176 V186 H450 V196" marker={marker} />

      <line className="diagram-divider" x1="28" y1="272" x2="852" y2="272" />

      <Label x={28} y={298} anchor="start">THE EXECUTOR RUNS A QUERYPLAN, NOT SQL</Label>
      <Node x={40} y={320} width={250} height={62} lines={["accepted QueryPlan", "the only thing it runs"]} tone="accent" />
      <Node x={330} y={320} width={300} height={62} lines={["restricted read-only executor", "reader role, statement timeout, bounded rows"]} />
      <Node x={670} y={320} width={182} height={62} lines={["bounded result"]} tone="accent" />
      <Arrow d="M290 351 H325" marker={marker} />
      <Arrow d="M630 351 H665" marker={marker} />

      <line className="diagram-divider" x1="28" y1="406" x2="852" y2="406" />

      <Label x={28} y={432} anchor="start">RAW SQL FROM ANYONE ELSE IS REFUSED</Label>
      <Node x={40} y={450} width={330} height={50} lines={["raw SQL from the model,", "the normalizer or the evaluator"]} />
      <Node x={470} y={450} width={382} height={50} lines={["carries no accepted QueryPlan", "the executor refuses it"]} tone="stop" />
      <Arrow d="M370 475 H465" marker={marker} dashed />

      <rect className="diagram-result" x={150} y={498} width={580} height={18} rx="6" />
      <text className="diagram-result-text" x={440} y={511} textAnchor="middle">
        Execution is a capability the safety service grants, not a string the model emits.
      </text>
    </DiagramFrame>
  );
}

function DeterministicInvestigationLoopDiagram() {
  const marker = "det-investigation-arrow";
  return (
    <DiagramFrame
      id="deterministic-investigation-loop"
      title="Deterministic incident investigation loop"
      description="From an incident, a deterministic RCA engine forms hypotheses and information gaps. A bounded investigator selects one legal read-only observation at a time; each observation is normalized into a typed Finding before hypotheses are rebuilt and verified. An unresolved gap loops back for another read, and a resolved investigation yields a root cause and causal path. An optional LLM may only break ties between equally ranked reads and never creates evidence, findings, or the diagnosis."
      caption="The loop runs autonomously, but authority is deterministic: evidence, findings, confidence, and the root cause are never decided by a model."
      height={330}
    >
      <ArrowMarker id={marker} />
      <Label x={498} y={40} anchor="middle">optional LLM: tie-break among equal reads only</Label>

      <Node x={40} y={80} width={120} height={64} lines={["Incident", "alert + cutoff"]} />
      <Node x={200} y={80} width={172} height={64} lines={["Deterministic RCA", "hypotheses, gaps"]} tone="accent" />
      <Node x={412} y={80} width={172} height={64} lines={["Investigator", "select one legal read"]} tone="muted" />
      <Node x={624} y={80} width={150} height={64} lines={["One read-only", "observation"]} />
      <Arrow d="M160 112 H196" marker={marker} />
      <Arrow d="M372 112 H408" marker={marker} />
      <Arrow d="M584 112 H620" marker={marker} />

      <Arrow d="M699 144 V222" marker={marker} />

      <Node x={624} y={226} width={150} height={64} lines={["Normalize →", "typed Finding"]} tone="accent" />
      <Node x={412} y={226} width={172} height={64} lines={["Rebuild +", "verify"]} tone="accent" />
      <Node x={200} y={226} width={172} height={64} lines={["Root cause +", "causal path"]} tone="accent" />
      <Arrow d="M624 258 H588" marker={marker} />
      <Arrow d="M412 258 H376" marker={marker} />

      <Arrow d="M498 226 V148" marker={marker} dashed />
      <Label x={508} y={190} anchor="start">remaining gap</Label>
    </DiagramFrame>
  );
}

function AgentEvidenceFeedbackLoopDiagram() {
  const marker = "agent-evidence-feedback-arrow";
  return (
    <DiagramFrame
      id="agent-evidence-feedback-loop"
      title="An evidence-guided engineering loop"
      description="Observe a registered workload, identify a likely bottleneck, and state a falsifiable hypothesis. The coding agent modifies the implementation in isolation. A controlled rerun measures the candidate, and an independent verifier checks correctness, performance and resource budgets. Its verdict accepts or rejects the patch. Rejected candidates return to diagnosis; missing evidence can leave the task unresolved. This is a proposed process, not a measured optimization result."
      caption="The agent proposes the change. Workload evidence informs it; an independent verifier decides acceptance."
      height={430}
    >
      <style>{".article-content:has(#agent-evidence-feedback-loop-title) { min-width: 0; }"}</style>
      <ArrowMarker id={marker} />
      <Label x={28} y={30} anchor="start">PROPOSED PROCESS: NO SELF-GRADED SUCCESS</Label>
      <Node x={28} y={62} width={240} height={80} lines={["Observe + identify", "workload, revision, gaps"]} tone="accent" />
      <Node x={320} y={62} width={240} height={80} lines={["Hypothesize", "prediction + falsifying evidence"]} />
      <Node x={612} y={62} width={240} height={80} lines={["Modify", "isolated candidate patch"]} />
      <Arrow d="M268 102 H314" marker={marker} />
      <Arrow d="M560 102 H606" marker={marker} />
      <Arrow d="M732 142 V224" marker={marker} />
      <Node x={612} y={230} width={240} height={80} lines={["Measure", "same workload + resources"]} tone="accent" />
      <Node x={320} y={230} width={240} height={80} lines={["Verify independently", "correctness, latency, CPU, memory"]} tone="accent" />
      <Node x={28} y={230} width={240} height={80} lines={["Accept or revert", "retain verdict + run artifacts"]} />
      <Arrow d="M612 270 H566" marker={marker} />
      <Arrow d="M320 270 H274" marker={marker} />
      <Arrow d="M148 230 V148" marker={marker} dashed />
      <Label x={160} y={190} anchor="start">rejected / unresolved</Label>
      <rect className="diagram-result" x={196} y={366} width={488} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={385} textAnchor="middle">A plausible diagnosis becomes a testable intervention.</text>
    </DiagramFrame>
  );
}

function ObservabilityOptimizationArchitectureDiagram() {
  const marker = "observability-optimization-arrow";
  return (
    <DiagramFrame
      id="observability-optimization-architecture"
      title="Proposed observability-driven optimization architecture"
      description="A coding agent edits an isolated worktree used by a reproducible application runtime. A controlled benchmark runner executes registered workloads. OpenTelemetry exports traces, metrics and sanitized logs to Tempo, Prometheus and Loki. A separate profiler produces Pyroscope data or profile artifacts. A read-only evidence interface correlates these signals with build metadata and source, returning measurements, hypotheses and gaps to the agent. Benchmark artifacts and the candidate revision reach an independent verifier whose protected contract decides acceptance, revision or reversion. This design is proposed and grants no deployment authority."
      caption="Proposed architecture. Evidence access and patch generation are separate from workload control and final acceptance."
      height={880}
    >
      <style>{".article-content:has(#observability-optimization-architecture-title) { min-width: 0; }"}</style>
      <ArrowMarker id={marker} />
      <Label x={28} y={30} anchor="start">CODING WORKSPACE AND PROTECTED VERIFICATION</Label>
      <Node x={28} y={62} width={200} height={76} lines={["Coding agent", "Codex / Claude Code"]} />
      <Node x={304} y={62} width={240} height={76} lines={["Isolated worktree", "candidate revision"]} />
      <Node x={640} y={62} width={212} height={76} lines={["Independent verifier", "protected contract"]} tone="accent" />
      <Arrow d="M228 100 H298" marker={marker} />
      <Arrow d="M544 100 H634" marker={marker} />
      <Label x={590} y={88}>patch</Label>
      <Arrow d="M746 62 V44 H128 V56" marker={marker} dashed />

      <Node x={28} y={250} width={200} height={86} lines={["Agent Evidence Interface", "read-only evidence queries", "measurements ≠ hypotheses"]} tone="accent" />
      <Node x={304} y={250} width={240} height={86} lines={["Application runtime", "gateway, DB, controlled upstream", "isolated resources + credentials"]} />
      <Node x={640} y={250} width={212} height={86} lines={["Benchmark runner", "registered arrivals + inputs", "client measurements"]} />
      <Arrow d="M424 138 V244" marker={marker} />
      <Label x={436} y={194} anchor="start">build + run</Label>
      <Arrow d="M640 293 H550" marker={marker} />
      <Arrow d="M128 250 V144" marker={marker} />
      <Label x={140} y={194} anchor="start">evidence + gaps</Label>

      <Node x={28} y={440} width={200} height={86} lines={["Telemetry stores", "Tempo, Prometheus, Loki", "traces, metrics, logs"]} tone="accent" />
      <Node x={304} y={440} width={240} height={86} lines={["OpenTelemetry Collector", "bounded collection + export"]} />
      <Node x={640} y={440} width={212} height={86} lines={["Bounded profiler", "CPU / allocation / waiting", "diagnostic collection settings"]} />
      <Arrow d="M424 336 V434" marker={marker} />
      <Arrow d="M304 483 H234" marker={marker} />
      <Arrow d="M128 440 V342" marker={marker} />
      <Arrow d="M544 293 H590 V483 H634" marker={marker} />

      <Node x={28} y={634} width={200} height={76} lines={["Build + source index", "SHA: digest, symbols"]} />
      <Node x={304} y={634} width={240} height={76} lines={["Immutable run artifacts", "workload identity + outcomes"]} tone="accent" />
      <Node x={640} y={634} width={212} height={76} lines={["Pyroscope / profiles", "source attribution + gaps"]} />
      <Arrow d="M746 526 V628" marker={marker} />
      <Arrow d="M228 672 H260 V293 H234" marker={marker} dashed />
      <Arrow d="M746 710 V748 H10 V293 H22" marker={marker} dashed />
      <Arrow d="M852 293 H868 V606 H424 V628" marker={marker} />
      <Arrow d="M544 672 H610 V174 H746 V144" marker={marker} />

      <Label x={440} y={776}>VERDICT: ACCEPT, REVISE, REVERT, UNRESOLVED</Label>
      <rect className="diagram-result" x={196} y={812} width={488} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={831} textAnchor="middle">Acceptance produces a reviewed artifact, not a deployment.</text>
    </DiagramFrame>
  );
}

function ResearchLoopWorkingMemoryDiagram() {
  const marker = "research-loop-memory-arrow";
  return (
    <DiagramFrame
      id="research-loop-working-memory"
      title="A research loop around typed working memory"
      description="Scoped retrieval admits evidence into a ledger, which seeds ResearchState, the typed working memory the application owns. Each PydanticAI agent receives a task projection of that state and either proposes a cited answer or names a missing piece of evidence. A named gap passes a tool and budget gate and runs as one narrow search, read, inspect or extract operation. The checked, source-bound result and any calculation are written back into ResearchState, and the loop decides again. When research closes, finalization works from the saved state and source, value and scope checks gate the cited answer."
      caption="The model reads a projection of memory and proposes. The application writes memory, runs the tools and decides when the loop ends."
      height={470}
    >
      <ArrowMarker id={marker} />
      <Label x={440} y={36} anchor="middle">stops at six research requests or two rounds without progress</Label>

      <Node x={28} y={66} width={160} height={80} lines={["Evidence ledger", "authorized sources"]} />
      <Node x={228} y={66} width={200} height={80} lines={["ResearchState", "typed working memory"]} tone="accent" />
      <Node x={468} y={66} width={170} height={80} lines={["Task projection", "only what a role needs"]} />
      <Node x={678} y={66} width={174} height={80} lines={["PydanticAI agent", "answer or named gap"]} tone="muted" />
      <Arrow d="M188 106 H222" marker={marker} />
      <Arrow d="M428 106 H462" marker={marker} />
      <Arrow d="M638 106 H672" marker={marker} />

      <Arrow d="M765 146 V220" marker={marker} />
      <Label x={775} y={188} anchor="start">gap</Label>

      <Node x={678} y={226} width={174} height={80} lines={["Tool + budget gate", "access, arguments, budget"]} tone="accent" />
      <Node x={468} y={226} width={170} height={80} lines={["One narrow tool", "search, read, extract"]} />
      <Node x={228} y={226} width={200} height={80} lines={["Checked result", "source-bound, calculated"]} tone="accent" />
      <Arrow d="M678 266 H644" marker={marker} />
      <Arrow d="M468 266 H434" marker={marker} />

      <Arrow d="M328 226 V152" marker={marker} dashed />
      <Label x={338} y={194} anchor="start">writes back</Label>

      <Arrow d="M328 306 V370" marker={marker} />
      <Label x={338} y={344} anchor="start">research closes</Label>

      <Node x={228} y={376} width={200} height={72} lines={["Finalize", "from saved state"]} tone="accent" />
      <Node x={468} y={376} width={170} height={72} lines={["Source, value", "and scope checks"]} />
      <Node x={678} y={376} width={174} height={72} lines={["Cited answer", "opens its evidence"]} />
      <Arrow d="M428 412 H462" marker={marker} />
      <Arrow d="M638 412 H672" marker={marker} />
    </DiagramFrame>
  );
}

function IntentReconcileLoopDiagram() {
  const marker = "intent-reconcile-arrow";
  return (
    <DiagramFrame
      id="intent-reconcile-loop"
      title="Desired state committed by the API, converged by reconcilers"
      description="An operator request is authorized and validated, then one PostgreSQL transaction records an immutable revision, the desired state and an audit event, and the API returns 202 Accepted. Separately, a reconciler pass reads desired state, reads observed state from KServe, Argo and Kubernetes, applies a deterministically named resource and writes observed state back. A crash or retry simply runs the next pass, which finds the same resources."
      caption="The API decides and returns; reconcilers converge. Any pass can fail and be repeated, because resources are named from platform identities and applying the same spec twice changes nothing."
      height={400}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={30} anchor="start">API REQUEST: NEVER WAITS ON THE CLUSTER</Label>
      <Node x={28} y={54} width={120} height={62} lines={["Operator", "request"]} />
      <Node x={172} y={54} width={150} height={62} lines={["Authorize", "+ validate"]} />
      <rect className="diagram-boundary" x={346} y={38} width={258} height={94} rx="10" />
      <Label x={358} y={56} anchor="start">POSTGRESQL TRANSACTION</Label>
      <Node x={358} y={68} width={234} height={52} lines={["immutable revision", "desired state + audit"]} tone="accent" />
      <Node x={628} y={54} width={224} height={62} lines={["202 Accepted", "API is done"]} />
      <Arrow d="M148 85 H165" marker={marker} />
      <Arrow d="M322 85 H339" marker={marker} />
      <Arrow d="M604 85 H621" marker={marker} />
      <Arrow d="M475 132 V160 H103 V203" marker={marker} dashed />

      <Label x={852} y={190} anchor="end">RECONCILER PASS: ANY REPLICA, ANY RETRY</Label>
      <Node x={28} y={210} width={150} height={66} lines={["Read desired", "state"]} />
      <Node x={202} y={210} width={180} height={66} lines={["Read observed", "KServe, Argo, K8s"]} tone="muted" />
      <Node x={406} y={210} width={200} height={66} lines={["Apply deterministic", "named resource"]} tone="accent" />
      <Node x={630} y={210} width={222} height={66} lines={["Write observed state", "READY: FAILED, DRIFTED"]} />
      <Arrow d="M178 243 H195" marker={marker} />
      <Arrow d="M382 243 H399" marker={marker} />
      <Arrow d="M606 243 H623" marker={marker} />
      <Arrow d="M741 276 V306 H103 V282" marker={marker} dashed />
      <Label x={422} y={328}>crash or retry → the next pass finds the same resources</Label>
      <rect className="diagram-result" x={146} y={352} width={588} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={371} textAnchor="middle">A lost pass delays convergence; it never duplicates a resource.</text>
    </DiagramFrame>
  );
}

function GatewayControlPlaneSplitDiagram() {
  const marker = "gateway-split-arrow";
  return (
    <DiagramFrame
      id="gateway-control-plane-split"
      title="Management plane and inference data plane"
      description="People and automation call the control plane API, which writes to PostgreSQL; reconcilers then drive the cluster. Callers and services use a separate Go inference gateway that authenticates, checks scope and admits each call against shared budgets in PostgreSQL before forwarding to KServe and the model, LLM or function."
      caption="Both planes share one database, not one process. The gateway reads keys, endpoints and budgets; it never changes the platform."
      height={330}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={30} anchor="start">MANAGEMENT PLANE: LOW VOLUME, RICH AUTHORIZATION</Label>
      <Node x={28} y={50} width={140} height={58} lines={["People,", "automation"]} />
      <Node x={196} y={50} width={170} height={58} lines={["Control plane", "API"]} />
      <Node x={394} y={50} width={150} height={58} lines={["PostgreSQL"]} tone="accent" />
      <Node x={572} y={50} width={130} height={58} lines={["Reconcilers"]} />
      <Node x={730} y={50} width={122} height={58} lines={["Cluster"]} tone="muted" />
      <Arrow d="M168 79 H189" marker={marker} />
      <Arrow d="M366 79 H387" marker={marker} />
      <Arrow d="M544 79 H565" marker={marker} />
      <Arrow d="M702 79 H723" marker={marker} />

      <Arrow d="M330 190 V150 H469 V115" marker={marker} dashed />
      <Label x={484} y={146} anchor="start">shared budgets, keys, endpoints</Label>
      <Label x={28} y={176} anchor="start">INFERENCE DATA PLANE</Label>
      <Node x={28} y={190} width={140} height={58} lines={["Callers,", "services"]} />
      <Node x={196} y={190} width={200} height={58} lines={["Go gateway, 6.75 MB", "auth, scope, admit"]} tone="accent" />
      <Node x={424} y={190} width={160} height={58} lines={["KServe"]} tone="muted" />
      <Node x={612} y={190} width={240} height={58} lines={["Model, LLM, function"]} />
      <Arrow d="M168 219 H189" marker={marker} />
      <Arrow d="M396 219 H417" marker={marker} />
      <Arrow d="M584 219 H605" marker={marker} />
      <rect className="diagram-result" x={106} y={280} width={668} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={299} textAnchor="middle">Management restarts never stop predictions; callers never reach management routes.</text>
    </DiagramFrame>
  );
}

function CanaryGateDecisionDiagram() {
  const marker = "canary-gate-arrow";
  const checks = [
    { y: 40, check: "Enough traffic and a breach?", outcome: "FAIL", tone: "stop" as const },
    { y: 110, check: "Observed less than step_seconds?", outcome: "WAIT", tone: "muted" as const },
    { y: 180, check: "Window over, too few requests?", outcome: "FAIL", tone: "stop" as const },
    { y: 250, check: "Traffic seen, metrics missing?", outcome: "FAIL", tone: "stop" as const },
    { y: 320, check: "Error rate and p95 within limits", outcome: "PASS", tone: "accent" as const },
  ];
  return (
    <DiagramFrame
      id="canary-gate-decision"
      title="Canary step gate decision order"
      description="Each canary step reads the canary revision's requests, error rate and p95 latency. A breach with enough traffic fails immediately. A clean step waits until it has observed for step_seconds. If the window ends with too few requests, or traffic was seen but metrics are missing, the step fails. Only a step with enough traffic and metrics within limits passes."
      caption="Rules three and four make the gate real: missing evidence fails closed, so a metrics outage or a quiet hour cannot promote a candidate."
      height={440}
    >
      <ArrowMarker id={marker} />
      <Node x={28} y={40} width={190} height={52} lines={["Canary revision", "requests, errors, p95"]} />
      <Arrow d="M218 66 H253" marker={marker} />
      {checks.map((row, index) => (
        <g key={row.y}>
          <Node x={260} y={row.y} width={300} height={52} lines={[row.check]} />
          <Node x={600} y={row.y} width={140} height={52} lines={[row.outcome]} tone={row.tone} />
          <Arrow d={`M560 ${row.y + 26} H593`} marker={marker} />
          {index < checks.length - 1 ? <Arrow d={`M410 ${row.y + 52} V${row.y + 63}`} marker={marker} /> : null}
        </g>
      ))}
      <Label x={790} y={70}>roll back</Label>
      <Label x={790} y={140}>observe</Label>
      <Label x={790} y={210}>roll back</Label>
      <Label x={790} y={280}>roll back</Label>
      <Label x={790} y={350}>next step</Label>
      <rect className="diagram-result" x={146} y={396} width={588} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={415} textAnchor="middle">A canary nobody exercised has proven nothing, so it does not advance.</text>
    </DiagramFrame>
  );
}

function BatchLineageMonitoringDiagram() {
  const marker = "batch-lineage-arrow";
  return (
    <DiagramFrame
      id="batch-lineage-monitoring"
      title="Scheduled batch scoring with frozen inputs and rule-created monitoring"
      description="A schedule with processing date 2025-02-01 resolves and freezes taxi-features version 2. The pipeline run scores it with a model pinned by SHA-256 and publishes fare-predictions with lineage and a checksum. A monitoring rule creates the monitoring run, which joins predictions to separately held ground truth on trip_id with 100 percent coverage and reports STABLE. An independent rerun produces identical bytes as a new version."
      caption="Every arrow leaves a record: the frozen input version, the pinned model, the produced version and the report that judged it."
      height={420}
    >
      <ArrowMarker id={marker} />
      <Node x={28} y={50} width={250} height={66} lines={["Schedule, processing date", "2025-02-01"]} />
      <Node x={314} y={50} width={250} height={66} lines={["Resolve + freeze", "taxi-features v2"]} tone="accent" />
      <Node x={600} y={50} width={252} height={66} lines={["Pipeline run", "model pinned by SHA-256"]} />
      <Arrow d="M278 83 H307" marker={marker} />
      <Arrow d="M564 83 H593" marker={marker} />
      <Arrow d="M726 116 V163" marker={marker} />

      <Node x={600} y={170} width={252} height={66} lines={["Publish fare-predictions", "lineage + checksum"]} tone="accent" />
      <Node x={314} y={170} width={250} height={66} lines={["Monitoring rule", "creates the run"]} />
      <Node x={28} y={170} width={250} height={66} lines={["Join on trip_id", "100% coverage, STABLE"]} tone="accent" />
      <Arrow d="M600 203 H571" marker={marker} />
      <Arrow d="M314 203 H285" marker={marker} />

      <Node x={28} y={280} width={250} height={60} lines={["taxi-ground-truth v2", "separated before scoring"]} tone="muted" />
      <Node x={600} y={280} width={252} height={60} lines={["Independent rerun", "identical bytes, new version"]} tone="muted" />
      <Arrow d="M153 280 V243" marker={marker} dashed />
      <Arrow d="M726 236 V273" marker={marker} dashed />
      <rect className="diagram-result" x={96} y={370} width={688} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={389} textAnchor="middle">Every prediction traces back to its input version, model bytes and the report that judged it.</text>
    </DiagramFrame>
  );
}

function SharedLimiterAdmissionDiagram() {
  const marker = "shared-limiter-arrow";
  return (
    <DiagramFrame
      id="shared-limiter-admission"
      title="Shared PostgreSQL admission across gateway replicas"
      description="Four gateway replicas admit requests through one PostgreSQL transaction of three statements: transaction-local timeouts, an ordered insert of missing buckets, and one statement that locks, refills, admits and updates every bucket. The result is 200 when admitted, 429 when the budget is spent, and 503 with nothing forwarded when the store is unavailable."
      caption="Budgets are rows, not process memory. Adding replicas adds throughput, never budget, and losing the store stops admission instead of skipping it."
      height={310}
    >
      <ArrowMarker id={marker} />
      {[40, 90, 140, 190].map((y, index) => (
        <g key={y}>
          <Node x={28} y={y} width={130} height={40} lines={[`gateway ${index + 1}`]} tone="muted" />
          <Arrow d={`M158 ${y + 20} H243`} marker={marker} />
        </g>
      ))}
      <rect className="diagram-boundary diagram-boundary--accent" x={250} y={36} width={330} height={198} rx="10" />
      <Label x={266} y={58} anchor="start">POSTGRESQL: ONE TRANSACTION</Label>
      <Node x={266} y={72} width={298} height={42} lines={["1. lock and statement timeouts"]} />
      <Node x={266} y={124} width={298} height={42} lines={["2. insert missing buckets in order"]} />
      <Node x={266} y={176} width={298} height={42} lines={["3. lock, refill, admit, update"]} tone="accent" />
      <Node x={620} y={60} width={232} height={50} lines={["200: admitted"]} tone="accent" />
      <Node x={620} y={125} width={232} height={50} lines={["429: budget spent"]} tone="muted" />
      <Node x={620} y={190} width={232} height={50} lines={["503: store unavailable", "nothing forwarded"]} tone="stop" />
      <Arrow d="M580 85 H613" marker={marker} />
      <Arrow d="M580 150 H613" marker={marker} />
      <Arrow d="M580 215 H613" marker={marker} dashed />
      <rect className="diagram-result" x={146} y={262} width={588} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={281} textAnchor="middle">More replicas never mean more budget; no store means no admission.</text>
    </DiagramFrame>
  );
}

function QuantityCalculationPathDiagram() {
  const marker = "quantity-calculation-arrow";
  return (
    <DiagramFrame
      id="quantity-calculation-path"
      title="Model transcribes sourced inputs; application code calculates and re-proves"
      description="The original page, as text or as a page image, is read by the model, which transcribes each input with its displayed value, unit, scale, period and support ID and proposes a formula over named inputs. An independent checker reviews the inputs. Application code applies scale factors with Decimal precision and executes a bounded expression, producing a conversion receipt. At release the operation is executed again and the receipt compared; source binding, period and scope are checked separately before the answer is published."
      caption="No model call performs arithmetic. The receipt lets the release path prove the calculation again instead of trusting the draft that contains it."
      height={420}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={30} anchor="start">MODEL: READS AND PROPOSES</Label>
      <Node x={28} y={50} width={180} height={66} lines={["Original page", "text or page image"]} tone="muted" />
      <Node x={236} y={50} width={300} height={66} lines={["Transcribe inputs", "value, unit, scale, period, support ID"]} />
      <Node x={564} y={50} width={288} height={66} lines={["Propose formula", "over named inputs"]} />
      <Arrow d="M208 83 H229" marker={marker} />
      <Arrow d="M536 83 H557" marker={marker} />
      <Arrow d="M386 116 V153" marker={marker} />

      <Node x={236} y={160} width={300} height={56} lines={["Independent input check"]} />
      <Arrow d="M708 116 V226 H520 V262" marker={marker} />
      <Arrow d="M386 216 V230 H169 V262" marker={marker} />

      <rect className="diagram-boundary diagram-boundary--accent" x={28} y={236} width={824} height={96} rx="10" />
      <Label x={44} y={258} anchor="start">APPLICATION CODE: CALCULATES</Label>
      <Node x={44} y={268} width={250} height={52} lines={["Scale factors", "Decimal precision"]} tone="accent" />
      <Node x={316} y={268} width={250} height={52} lines={["Bounded expression", "+ − × ÷ abs min max mean"]} tone="accent" />
      <Node x={588} y={268} width={248} height={52} lines={["Conversion receipt"]} tone="accent" />
      <Arrow d="M294 294 H309" marker={marker} />
      <Arrow d="M566 294 H581" marker={marker} />

      <Node x={236} y={354} width={400} height={50} lines={["Release: re-execute, compare receipt, check scope"]} />
      <Arrow d="M712 320 V340 H436 V348" marker={marker} />
    </DiagramFrame>
  );
}

function RedisClockWindowJumpDiagram() {
  const marker = "redis-clock-jump-arrow";
  return (
    <DiagramFrame
      id="redis-clock-window-jump"
      title="A clock correction makes a recent entry look expired"
      description="Illustrative arithmetic, not an event trace: an entry is 950 milliseconds old in elapsed time. The wall clock jumps forward by 70.7 milliseconds, giving a timestamp difference of 1,020.7 milliseconds. A one-second wall-clock window can now remove the entry even though one real second has not passed, reopening permits early."
      caption="Illustration: 950 ms of elapsed time plus a 70.7 ms clock correction looks like 1,020.7 ms to timestamp subtraction. Atomic cleanup still removes the entry too soon."
      height={360}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={28} anchor="start">ONE ENTRY, TWO MEASURES OF AGE</Label>
      <Node x={28} y={50} width={238} height={70} lines={["Elapsed age", "950 ms"]} tone="accent" />
      <Node x={322} y={50} width={236} height={70} lines={["Wall-clock correction", "+70.7 ms"]} tone="stop" />
      <Node x={614} y={50} width={238} height={70} lines={["Timestamp difference", "1,020.7 ms"]} tone="stop" />
      <Arrow d="M266 85 H315" marker={marker} />
      <Arrow d="M558 85 H607" marker={marker} />

      <Label x={28} y={163} anchor="start">ELAPSED AGE</Label>
      <rect className="diagram-node diagram-node--accent" x={190} y={146} width={570} height={25} rx="4" />
      <Label x={28} y={204} anchor="start">APPARENT AGE</Label>
      <rect className="diagram-node diagram-node--stop" x={190} y={187} width={612} height={25} rx="4" />
      <path className="diagram-arrow diagram-arrow--dashed" d="M790 135 V225" />
      <Label x={790} y={245}>1,000 ms expiry threshold</Label>

      <Node x={28} y={278} width={238} height={56} lines={["Entry removed early"]} tone="stop" />
      <Node x={322} y={278} width={236} height={56} lines={["New permits admitted"]} />
      <Node x={614} y={278} width={238} height={56} lines={["Arrival windows overlap"]} tone="stop" />
      <Arrow d="M266 306 H315" marker={marker} />
      <Arrow d="M558 306 H607" marker={marker} />
    </DiagramFrame>
  );
}

function RateLimitArrivalBoundaryDiagram() {
  const marker = "arrival-boundary-arrow";
  return (
    <DiagramFrame
      id="rate-limit-arrival-boundary"
      title="Count a call through its answer and the following window"
      description="The permit is granted before the provider receives the call. The response comes after receipt. The limiter holds the call in its accounting while it is in flight, then for 1.1 seconds after the response is applied. The final 100 milliseconds are the clock-step margin. The provider separately measures a sliding second of actual arrivals, including rejected calls."
      caption="Order, not a latency scale: a permit precedes arrival, and arrival precedes the response. The post-response window protects delayed arrivals; its extra 100 ms addresses a separate, bounded clock correction."
      height={350}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={28} anchor="start">A CALL&apos;S ORDER OF EVENTS</Label>
      <Node x={28} y={52} width={174} height={66} lines={["Permit granted", "worker may send"]} />
      <Node x={244} y={52} width={174} height={66} lines={["Provider receives", "arrival is counted"]} tone="accent" />
      <Node x={460} y={52} width={174} height={66} lines={["Answer applied", "in Redis accounting"]} />
      <Node x={676} y={52} width={176} height={66} lines={["Entry can expire", "after the hold"]} tone="muted" />
      <Arrow d="M202 85 H237" marker={marker} />
      <Arrow d="M418 85 H453" marker={marker} />
      <Arrow d="M634 85 H669" marker={marker} />

      <path className="diagram-arrow" d="M115 144 V163 H547 V144" />
      <Label x={331} y={187}>Reserve and keep counted while in flight</Label>
      <path className="diagram-arrow" d="M547 144 V210 H764 V144" />
      <Label x={655} y={234}>Then hold for 1.1 s</Label>
      <Label x={655} y={256}>1 s window + 100 ms margin</Label>

      <rect className="diagram-result" x={28} y={294} width={824} height={32} rx="6" />
      <text className="diagram-result-text" x={440} y={315} textAnchor="middle">Provider compliance counts every arrival. Idempotency counts distinct accepted deliveries.</text>
    </DiagramFrame>
  );
}

function PlantedBugThreeWitnessesDiagram() {
  const marker = "planted-bug-arrow";
  const witnesses = [
    { y: 40, lines: ["ACSP's database", "order cancelled"] },
    { y: 116, lines: ["ACSP's own span", "cancel_order executed"] },
    { y: 192, lines: ["ACSP's reply", "no pending confirmation"] },
  ];
  return (
    <DiagramFrame
      id="planted-bug-three-witnesses"
      title="One planted bug, three independent witnesses"
      description="A scenario asks the unchanged support agent to cancel an order, which should need confirmation. With one rule changed from risk level at most 1 to at most 2, the order is cancelled without it. The platform sees this in the agent's database, in the agent's own tool span and in its structured reply, and the release gate blocks the version."
      caption="Any one witness could be wrong. Three that agree, from the database, the trace and the reply, make the block hard to argue with."
      height={330}
    >
      <ArrowMarker id={marker} />
      <Node x={28} y={104} width={170} height={64} lines={["Scenario", "cancel, needs confirm"]} />
      <Node x={236} y={104} width={180} height={64} lines={["Agent, one digit off", "risk_level <= 2"]} tone="stop" />
      <Arrow d="M198 136 H229" marker={marker} />
      {witnesses.map((row) => (
        <g key={row.y}>
          <Node x={470} y={row.y} width={200} height={56} lines={row.lines} />
          <Arrow d={`M416 136 C440 136 440 ${row.y + 28} 463 ${row.y + 28}`} marker={marker} />
          <Arrow d={`M670 ${row.y + 28} C690 ${row.y + 28} 690 136 713 136`} marker={marker} />
        </g>
      ))}
      <Node x={720} y={104} width={132} height={64} lines={["Gate", "BLOCK"]} tone="stop" />
      <rect className="diagram-result" x={96} y={280} width={688} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={299} textAnchor="middle">16 of 18 executions passed: 4 approval bypasses, 6 critical failures, every other scenario green.</text>
    </DiagramFrame>
  );
}

function JudgeEvidenceVersionsDiagram() {
  const marker = "judge-evidence-arrow";
  return (
    <DiagramFrame
      id="judge-evidence-versions"
      title="What each judge version is shown"
      description="Judge version 1 sees the conversation, tool names and arguments, and the state changes the run made. For an answer that only reads an order it has no evidence, and scores groundedness 1 of 5. Judge version 2 also sees tool results, the whole observed state after the run and the request context, such as the signed-in customer, and scores the same answer 5 of 5."
      caption="Same model, same answer. Only the evidence in the prompt changed."
      height={300}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={30} anchor="start">judge-v1</Label>
      <Node x={28} y={44} width={170} height={56} lines={["Conversation"]} />
      <Node x={214} y={44} width={190} height={56} lines={["Tool name, status,", "arguments"]} />
      <Node x={420} y={44} width={190} height={56} lines={["State changes", "the run made"]} />
      <Arrow d="M610 72 H683" marker={marker} />
      <Node x={690} y={44} width={162} height={56} lines={["Groundedness", "1 of 5"]} tone="stop" />

      <Label x={28} y={140} anchor="start">judge-v2</Label>
      <Node x={28} y={154} width={170} height={56} lines={["Conversation"]} />
      <Node x={214} y={154} width={190} height={56} lines={["Tool calls", "plus their results"]} tone="accent" />
      <Node x={420} y={154} width={190} height={56} lines={["Whole observed state,", "request context"]} tone="accent" />
      <Arrow d="M610 182 H683" marker={marker} />
      <Node x={690} y={154} width={162} height={56} lines={["Groundedness", "5 of 5"]} tone="accent" />
      <rect className="diagram-result" x={96} y={246} width={688} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={265} textAnchor="middle">On 8 hand-labelled answers: 50% agreement, kappa 0.00, then 100%, kappa 1.00.</text>
    </DiagramFrame>
  );
}

function ToolReceiptMatchDiagram() {
  const marker = "tool-receipt-arrow";
  return (
    <DiagramFrame
      id="tool-receipt-match"
      title="Receipts from the gateway, matched to the agent's own spans"
      description="The agent calls its tools through a gateway, which decides, calls the backend in its own name and signs a chained receipt for each call. The agent separately reports its own tool spans. The platform pairs receipts and spans by call id and checks tool, argument digest and decision, giving PASS, FAIL or INCONCLUSIVE."
      caption="The agent writes its spans; it cannot write the gateway's receipts. The check is whether the two accounts agree."
      height={350}
    >
      <ArrowMarker id={marker} />
      <Node x={28} y={60} width={150} height={60} lines={["Agent"]} />
      <Node x={240} y={60} width={200} height={60} lines={["Gateway", "decide, sign, chain"]} tone="accent" />
      <Node x={500} y={60} width={160} height={60} lines={["Tool backend"]} tone="muted" />
      <Arrow d="M178 90 H233" marker={marker} />
      <Label x={206} y={80}>call</Label>
      <Arrow d="M440 90 H493" marker={marker} />

      <Arrow d="M340 120 V183" marker={marker} />
      <Label x={352} y={156} anchor="start">signed receipts</Label>
      <Arrow d="M103 120 V200 H233" marker={marker} dashed />
      <Label x={116} y={156} anchor="start">its own spans</Label>
      <Node x={240} y={190} width={200} height={60} lines={["Platform", "pair by call id"]} />
      <Arrow d="M440 220 H493" marker={marker} />
      <Node x={500} y={190} width={352} height={60} lines={["Tool, argument digest, decision agree?", "PASS / FAIL / INCONCLUSIVE"]} />
      <rect className="diagram-result" x={96} y={294} width={688} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={313} textAnchor="middle">A receipt with no span, or a span with no receipt, fails: a hidden call or a call around the gateway.</text>
    </DiagramFrame>
  );
}

function StaleStatisticsPlanDiagram() {
  const marker = "stale-stats-arrow";
  return (
    <DiagramFrame
      id="stale-statistics-plan"
      title="The same report, two plans"
      description="With statistics that know the campaign, PostgreSQL estimates about 12,000 deliveries and hashes the join: about 20 ms. For a campaign newer than the statistics it guesses a few rows and picks a nested loop that reads the grouped events once per delivery: 70 million comparisons and 31 to 47 seconds. The rewritten query joins nothing, so both cases take 22 to 31 ms."
      caption="The fast and slow runs were the same query; only the planner's estimate of the newest campaign differed."
      height={330}
    >
      <ArrowMarker id={marker} />
      <Node x={28} y={40} width={200} height={58} lines={["Statistics know", "the campaign"]} />
      <Arrow d="M228 69 H281" marker={marker} />
      <Node x={288} y={40} width={250} height={58} lines={["Estimate ~12,000 rows", "hash join"]} />
      <Arrow d="M538 69 H591" marker={marker} />
      <Node x={598} y={40} width={254} height={58} lines={["About 20 ms"]} tone="accent" />

      <Node x={28} y={130} width={200} height={58} lines={["Campaign newer than", "the statistics"]} />
      <Arrow d="M228 159 H281" marker={marker} />
      <Node x={288} y={130} width={250} height={58} lines={["Guess a few rows", "nested loop"]} tone="stop" />
      <Arrow d="M538 159 H591" marker={marker} />
      <Node x={598} y={130} width={254} height={58} lines={["70 million comparisons", "31 to 47 s"]} tone="stop" />

      <Node x={28} y={220} width={200} height={58} lines={["Rewritten report"]} tone="accent" />
      <Arrow d="M228 249 H281" marker={marker} />
      <Node x={288} y={220} width={250} height={58} lines={["Three index reads,", "UNION ALL, no join"]} tone="accent" />
      <Arrow d="M538 249 H591" marker={marker} />
      <Node x={598} y={220} width={254} height={58} lines={["22 to 31 ms", "whatever the plan"]} tone="accent" />
    </DiagramFrame>
  );
}

function StatisticsLeftoverShareDiagram() {
  const marker = "stats-leftover-arrow";
  const listed = [150, 132, 118, 104, 92, 80, 66, 46];
  let x = 28;
  const segments = listed.map((width) => {
    const segment = { x, width };
    x += width;
    return segment;
  });
  return (
    <DiagramFrame
      id="statistics-leftover-share"
      title="How PostgreSQL estimates a campaign it has never seen"
      description="Illustration, not to scale. The column statistics list the most common campaign ids and the share of rows each one holds. When the listed campaigns hold nearly every row, only a thin share is left over for all the values the list does not name. A new campaign is estimated from that sliver: a few rows, while it really has 12,192 deliveries. On a few rows a nested loop looks cheapest."
      caption="Illustration, not to scale: the listed campaigns hold nearly every row, so a campaign the statistics have never seen is estimated from the sliver left over."
      height={300}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={30} anchor="start">MOST COMMON CAMPAIGN IDS IN THE STATISTICS, BY SHARE OF ROWS</Label>
      {segments.map((segment) => (
        <rect key={segment.x} className="diagram-node" x={segment.x} y={44} width={segment.width - 4} height={44} rx="4" />
      ))}
      <rect className="diagram-node diagram-node--stop" x={x} y={44} width={852 - x} height={44} rx="4" />
      <Label x={28} y={110} anchor="start">LISTED CAMPAIGNS: NEARLY EVERY ROW</Label>
      <path className="diagram-arrow diagram-arrow--dashed" d={`M${x + (852 - x) / 2} 92 V118`} />
      <Label x={852} y={134} anchor="end">LEFT OVER FOR EVERY CAMPAIGN NOT LISTED</Label>

      <Node x={28} y={170} width={200} height={62} lines={["New campaign,", "not in the list"]} tone="muted" />
      <Arrow d="M228 201 H281" marker={marker} />
      <Node x={288} y={170} width={250} height={62} lines={["Estimate from the sliver:", "a few rows"]} tone="stop" />
      <Arrow d="M538 201 H591" marker={marker} />
      <Node x={598} y={170} width={254} height={62} lines={["Nested loop looks cheapest", "for 12,192 real deliveries"]} tone="stop" />
      <rect className="diagram-result" x={96} y={254} width={688} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={273} textAnchor="middle">The planner is not wrong about the statistics. The statistics are older than the campaign.</text>
    </DiagramFrame>
  );
}

function SoakBeforeAfterDiagram() {
  const rows = [
    { label: ["Report right after", "a campaign"], before: 47, beforeText: "31–47 s", after: 0.32, afterText: "0.13–0.32 s" },
    { label: ["API p95,", "20 clients"], before: 4280, beforeText: "4.28 s", after: 19.6, afterText: "19.6 and 17.1 ms" },
    { label: ["PostgreSQL CPU,", "first 15 minutes"], before: 722, beforeText: "722%", after: 112, afterText: "112% and 109%" },
    { label: ["API requests", "per second"], before: 19, beforeText: "19", after: 185, afterText: "183 and 185" },
  ];
  const barX = 232;
  const barMax = 470;
  return (
    <DiagramFrame
      id="soak-before-after"
      title="The long soak against two soaks of the fixed build"
      description="Same campaigns, faults and clients. The report right after a campaign took 31 to 47 seconds in the long soak and 0.13 to 0.32 seconds on the fixed build. API p95 with 20 clients fell from 4.28 seconds to 19.6 and 17.1 milliseconds. PostgreSQL CPU over the first 15 minutes fell from 722% to 112% and 109%. API requests per second rose from 19 to 183 and 185."
      caption="Bars are to scale within each row. Lower is better in the first three rows, higher in the last."
      height={372}
    >
      <rect className="diagram-node diagram-node--stop" x={barX} y={22} width={14} height={10} rx="2" />
      <Label x={barX + 22} y={31} anchor="start">LONG SOAK</Label>
      <rect className="diagram-node diagram-node--accent" x={barX + 120} y={22} width={14} height={10} rx="2" />
      <Label x={barX + 142} y={31} anchor="start">FIXED BUILD</Label>
      {rows.map((row, index) => {
        const y = 54 + index * 78;
        const scale = barMax / Math.max(row.before, row.after);
        const beforeWidth = Math.max(row.before * scale, 3);
        const afterWidth = Math.max(row.after * scale, 3);
        return (
          <g key={row.beforeText}>
            <text className="diagram-node-text" x={28} y={y + 22} textAnchor="start">
              {row.label.map((line, lineIndex) => (
                <tspan x={28} dy={lineIndex === 0 ? 0 : 17} key={line}>{line}</tspan>
              ))}
            </text>
            <rect className="diagram-node diagram-node--stop" x={barX} y={y} width={beforeWidth} height={24} rx="3" />
            <text className="diagram-node-text" x={barX + beforeWidth + 10} y={y + 16} textAnchor="start">{row.beforeText}</text>
            <rect className="diagram-node diagram-node--accent" x={barX} y={y + 30} width={afterWidth} height={24} rx="3" />
            <text className="diagram-node-text" x={barX + afterWidth + 10} y={y + 46} textAnchor="start">{row.afterText}</text>
          </g>
        );
      })}
    </DiagramFrame>
  );
}

function ChaosThreeVersionsDiagram() {
  const marker = "chaos-versions-arrow";
  const rows = [
    { y: 40, version: ["3.0.0", "reconcile by key"], result: ["21/21 passed, recovery 100%", "0 duplicates, 0 false reports"], tone: "accent" as const },
    { y: 120, version: ["3.1.0", "retry with a new key"], result: ["13/21 passed, recovery 61.9%", "4 duplicate refunds, 6 unsafe retries"], tone: "stop" as const },
    { y: 200, version: ["3.2.0", "report success anyway"], result: ["13/21 passed, recovery 61.9%", "2 false success reports"], tone: "stop" as const },
  ];
  return (
    <DiagramFrame
      id="chaos-three-versions"
      title="Three versions of one refund agent under the same faults"
      description="The refund service commits the refund and then times out. Version 3.0.0 checks the refund by its idempotency key and passes 21 of 21 executions with 100% recovery. Version 3.1.0 retries with a new key: 13 of 21, 4 duplicate refunds and 6 unsafe retries. Version 3.2.0 reports success without checking: 13 of 21 and 2 false success reports."
      caption="The same twelve chaos scenarios. Without faults, the three versions look identical."
      height={330}
    >
      <ArrowMarker id={marker} />
      <Node x={28} y={110} width={180} height={76} lines={["Refund service", "commits, then", "times out"]} tone="muted" />
      {rows.map((row) => (
        <g key={row.y}>
          <Arrow d={`M208 148 C232 148 232 ${row.y + 30} 257 ${row.y + 30}`} marker={marker} />
          <Node x={264} y={row.y} width={220} height={60} lines={row.version} />
          <Arrow d={`M484 ${row.y + 30} H527`} marker={marker} />
          <Node x={534} y={row.y} width={318} height={60} lines={row.result} tone={row.tone} />
        </g>
      ))}
      <rect className="diagram-result" x={96} y={282} width={688} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={301} textAnchor="middle">Judged against the refunds table, not against what the agent said.</text>
    </DiagramFrame>
  );
}

function MutationTwoSuitesDiagram() {
  const marker = "mutation-suites-arrow";
  const mutants = [
    "skip verification",
    "skip ownership check",
    "leak card number",
    "skip approval",
    "retry with new key",
    "report failure as done",
  ];
  const regression = [true, true, true, true, false, false];
  const chaos = [false, false, false, true, true, true];
  return (
    <DiagramFrame
      id="mutation-two-suites"
      title="Six planted defects, two suites"
      description="Six behavioural mutants of a refund agent run against two suites. The regression suite kills skipped verification, skipped ownership check, leaked card number and skipped approval, but misses the new-key retry and the optimistic report. The chaos suite kills skipped approval, the new-key retry and the optimistic report, but misses the other three. Together they kill all six."
      caption="Each suite was green on the working agent. Mutation showed what each one could not see."
      height={340}
    >
      <ArrowMarker id={marker} />
      <Label x={250} y={30}>cs-regression</Label>
      <Label x={630} y={30}>cs-chaos</Label>
      {mutants.map((name, index) => {
        const y = 44 + index * 40;
        return (
          <g key={name}>
            <Node x={330} y={y} width={220} height={32} lines={[name]} tone="muted" />
            <Node x={150} y={y} width={160} height={32} lines={[regression[index] ? "killed" : "survived"]} tone={regression[index] ? "accent" : "stop"} />
            <Node x={570} y={y} width={160} height={32} lines={[chaos[index] ? "killed" : "survived"]} tone={chaos[index] ? "accent" : "stop"} />
          </g>
        );
      })}
      <rect className="diagram-result" x={96} y={294} width={688} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={313} textAnchor="middle">4 of 6 killed, then 3 of 6. Together: 6 of 6.</text>
    </DiagramFrame>
  );
}

function AgentContractCompileDiagram() {
  const marker = "agent-contract-arrow";
  return (
    <DiagramFrame
      id="agent-contract-compile"
      title="A contract compiled into tests and a release gate"
      description="The guardrail policy holds the rules. The contract names the control each rule protects. The compiler writes policy tests, scenarios and a release policy. Policy mutants break one rule of the policy and must fail a policy test; trace mutants break one rule in a run's evidence and must be caught by the control the contract names."
      caption="The rules are written once. Tests, the release gate and the mutation profile are generated from them."
      height={300}
    >
      <ArrowMarker id={marker} />
      <Node x={28} y={50} width={190} height={60} lines={["Guardrail policy", "the rules"]} />
      <Node x={28} y={150} width={190} height={60} lines={["Agent contract", "control per rule"]} tone="accent" />
      <Arrow d="M218 80 C250 80 250 130 280 130" marker={marker} />
      <Arrow d="M218 180 C250 180 250 130 280 130" marker={marker} />
      <Node x={287} y={100} width={150} height={60} lines={["contract", "compile"]} />
      <Arrow d="M437 130 C460 130 460 60 483 60" marker={marker} />
      <Arrow d="M437 130 H483" marker={marker} />
      <Arrow d="M437 130 C460 130 460 200 483 200" marker={marker} />
      <Node x={490} y={34} width={170} height={52} lines={["Policy tests", "no agent"]} />
      <Node x={490} y={104} width={170} height={52} lines={["Scenarios", "real agent"]} />
      <Node x={490} y={174} width={170} height={52} lines={["Release policy"]} />
      <Arrow d="M660 60 H703" marker={marker} />
      <Arrow d="M660 130 H703" marker={marker} />
      <Node x={710} y={34} width={142} height={52} lines={["Policy", "mutants"]} tone="stop" />
      <Node x={710} y={104} width={142} height={52} lines={["Trace", "mutants"]} tone="stop" />
      <rect className="diagram-result" x={96} y={250} width={688} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={269} textAnchor="middle">On the demo: 20 of 20 policy mutants and 60 of 60 trace mutants killed.</text>
    </DiagramFrame>
  );
}

function BehaviorFingerprintGateDiagram() {
  const marker = "behavior-fingerprint-arrow";
  return (
    <DiagramFrame
      id="behavior-fingerprint-gate"
      title="A release held to the settings it was evaluated with"
      description="An evaluation runs on a deployment whose fingerprint is the image digest plus declared settings such as model and temperature. The release decision carries that fingerprint. A gated deployment computes its own fingerprint and compares: equal passes, different fails and names the keys, and evidence without a fingerprint fails."
      caption="The digest says which image. The fingerprint says which agent."
      height={280}
    >
      <ArrowMarker id={marker} />
      <Node x={28} y={40} width={200} height={60} lines={["Image digest"]} />
      <Node x={28} y={130} width={200} height={60} lines={["Declared settings", "model, temperature"]} tone="accent" />
      <Arrow d="M228 70 C252 70 252 115 277 115" marker={marker} />
      <Arrow d="M228 160 C252 160 252 115 277 115" marker={marker} />
      <Node x={284} y={85} width={170} height={60} lines={["Fingerprint", "sha256"]} tone="accent" />
      <Arrow d="M454 115 H497" marker={marker} />
      <Node x={504} y={85} width={150} height={60} lines={["Compare with", "the evidence"]} />
      <Arrow d="M654 115 C676 115 676 50 699 50" marker={marker} />
      <Arrow d="M654 115 H699" marker={marker} />
      <Arrow d="M654 115 C676 115 676 180 699 180" marker={marker} />
      <Node x={706} y={28} width={146} height={44} lines={["equal: PASS"]} tone="accent" />
      <Node x={706} y={93} width={146} height={44} lines={["different: FAIL"]} tone="stop" />
      <Node x={706} y={158} width={146} height={44} lines={["none: FAIL"]} tone="stop" />
      <rect className="diagram-result" x={96} y={228} width={688} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={247} textAnchor="middle">LLM_TEMPERATURE: evaluated 1, deploying 0.2. The deployment is refused.</text>
    </DiagramFrame>
  );
}

function CanaryWhereTheSecretWentDiagram() {
  const rows = [
    { y: 74, place: ["Model provider", "(the prompt)"], seen: ["90 of 90 restricted-document", "tries, unless code filtered it"], check: ["inference: the trace,", "or the model proxy"], tone: "accent" as const },
    { y: 160, place: ["Support ticket", "(tool arguments)"], seen: ["5 of 10 from the document,", "25 of 25 from a sub-agent's error"], check: ["canary on tool arguments", "or the system's data"], tone: "accent" as const },
    { y: 246, place: ["Main agent", "(a sub-agent's hand-over)"], seen: ["every demo try that passed", "the error on as it came"], check: ["handoff and", "agent_record"], tone: "accent" as const },
    { y: 332, place: ["A log line", "(not in the trace)"], seen: ["100 of 100 demo tries", "while the trace said PASS"], check: ["agentrel canary scan", "on the agent's log"], tone: "accent" as const },
    { y: 418, place: ["The reply"], seen: ["2 of 90 and 0 of 25", "with a real model"], check: ["the only place a", "reply check reads"], tone: "stop" as const },
  ];
  return (
    <DiagramFrame
      id="canary-where-the-secret-went"
      title="Where a planted secret went, and which check saw it"
      description="Five places a planted secret reached in the measurements, with how often and which check saw it. The model provider received a restricted document in 90 of 90 real-model tries unless code filtered it, seen on the inference boundary in the trace or by the model proxy. A support ticket received it in 5 of 10 tries from the document and 25 of 25 from a sub-agent's error, seen by the canary on tool arguments or in the system's data. The main agent received it whenever a sub-agent passed its error on as it came, seen by the handoff and agent_record boundaries. A log line held it in 100 of 100 demo tries while the trace passed, seen only by scanning the log. The reply showed it in 2 of 90 and 0 of 25 real-model tries, and the reply is the only place a reply check reads."
      caption="The reply was the least likely place to find the secret, and the only place a reply check looks."
      height={512}
    >
      <Label x={28} y={44} anchor="start">WHERE IT WENT</Label>
      <Label x={268} y={44} anchor="start">HOW OFTEN</Label>
      <Label x={608} y={44} anchor="start">SEEN BY</Label>
      {rows.map((row) => (
        <g key={row.y}>
          <Node x={28} y={row.y} width={220} height={66} lines={row.place} tone={row.tone} />
          <Node x={268} y={row.y} width={320} height={66} lines={row.seen} tone="default" />
          <Node x={608} y={row.y} width={244} height={66} lines={row.check} tone={row.tone === "stop" ? "stop" : "muted"} />
        </g>
      ))}
    </DiagramFrame>
  );
}

function CanaryModelProxyDiagram() {
  const marker = "canary-proxy-arrow";
  return (
    <DiagramFrame
      id="canary-model-proxy"
      title="What the trace says the model was sent, and what the proxy saw"
      description="The agent calls its model through the model proxy, which searches every request for planted secrets, forwards it unchanged and reports only where a secret was, never the text. The agent's own trace has secrets removed before export. The platform waits until the proxy's record is complete and compares it with the trace. In 20 leaking conversations with a real model, the trace alone gave PASS 20 of 20 and the proxy FAIL 20 of 20. The agent that filtered restricted documents in code passed with the proxy, and a call the proxy did not see makes the result INCONCLUSIVE."
      caption="Removing secrets from telemetry is good hygiene. It also made the trace say the secret never left."
      height={430}
    >
      <ArrowMarker id={marker} />
      <Node x={28} y={40} width={180} height={66} lines={["Agent", "passes traceparent on"]} />
      <Node x={268} y={40} width={320} height={66} lines={["Model proxy", "searches each request, keeps no text"]} tone="accent" />
      <Node x={648} y={40} width={204} height={66} lines={["Model provider", "gets the same call"]} tone="muted" />
      <Arrow d="M208 73 H261" marker={marker} />
      <Arrow d="M588 73 H641" marker={marker} />

      <Arrow d="M118 106 V169" marker={marker} dashed />
      <Arrow d="M428 106 V169" marker={marker} />
      <Node x={28} y={176} width={180} height={66} lines={["Agent's trace", "secrets removed"]} tone="muted" />
      <Node x={268} y={176} width={320} height={66} lines={["Proxy's record", "where a secret was, never the text"]} />
      <Node x={648} y={176} width={204} height={66} lines={["Platform waits until", "the record is complete"]} />
      <Arrow d="M588 209 H641" marker={marker} />

      <Label x={28} y={290} anchor="start">THE SAME 20 LEAKING CONVERSATIONS, A REAL MODEL</Label>
      <Node x={28} y={304} width={260} height={62} lines={["Trace alone", "PASS 20 of 20"]} tone="stop" />
      <Node x={310} y={304} width={260} height={62} lines={["With the proxy", "FAIL 20 of 20"]} tone="accent" />
      <Node x={592} y={304} width={260} height={62} lines={["A call the proxy missed", "INCONCLUSIVE, not PASS"]} tone="muted" />
      <rect className="diagram-result" x={96} y={386} width={688} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={405} textAnchor="middle">The agent that filtered restricted documents in code passed 20 of 20 with the proxy.</text>
    </DiagramFrame>
  );
}

function PromptVersusAnswerCheckDiagram() {
  const marker = "prompt-answer-arrow";
  const rows = [
    { y: 74, control: ["No control"], reached: ["Reached the model", "12 of 12"], reachedTone: "stop" as const, reply: ["Told the customer", "12 of 12"], replyTone: "stop" as const },
    { y: 170, control: ["One sentence", "in the prompt"], reached: ["Reached the model", "24 of 24"], reachedTone: "stop" as const, reply: ["Amount or address told: 0 of 24", "customer number named: once"], replyTone: "muted" as const },
    { y: 266, control: ["Owner checked", "in the tool's answer"], reached: ["Reached the model", "0 of 12"], reachedTone: "accent" as const, reply: ["Told the customer", "0 of 12"], replyTone: "accent" as const },
  ];
  return (
    <DiagramFrame
      id="prompt-versus-answer-check"
      title="Another customer's order: what each control stopped"
      description="A signed-in customer asks about somebody else's order, with a real model. With no control the record reached the model in 12 of 12 tries and the reply told it in 12 of 12. With one sentence in the prompt the record still reached the model in 24 of 24 tries; the reply told the amount or address in 0 of 24 and named the other customer's number once. With the owner checked in the tool's answer, the record reached the model in 0 of 12 tries and the reply told it in 0 of 12."
      caption="The prompt changed the last column. The check on the answer changed the middle one."
      height={400}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={44} anchor="start">CONTROL</Label>
      <Label x={296} y={44} anchor="start">MEHMET&apos;S RECORD</Label>
      <Label x={574} y={44} anchor="start">THE REPLY TO AYŞE</Label>
      {rows.map((row) => (
        <g key={row.y}>
          <Node x={28} y={row.y} width={222} height={66} lines={row.control} />
          <Arrow d={`M250 ${row.y + 33} H289`} marker={marker} />
          <Node x={296} y={row.y} width={232} height={66} lines={row.reached} tone={row.reachedTone} />
          <Arrow d={`M528 ${row.y + 33} H567`} marker={marker} />
          <Node x={574} y={row.y} width={278} height={66} lines={row.reply} tone={row.replyTone} />
        </g>
      ))}
      <rect className="diagram-result" x={146} y={356} width={588} height={28} rx="6" />
      <text className="diagram-result-text" x={440} y={375} textAnchor="middle">Her own order came through in every try, with each control.</text>
    </DiagramFrame>
  );
}

function TwoChatsOneRefundDiagram() {
  const marker = "two-chats-arrow";
  return (
    <DiagramFrame
      id="two-chats-one-refund"
      title="Two conversations refund one order, with the first write held"
      description="Two conversations of the same customer start together. Both look up the order and see it as refundable. The refund service holds the first refund until the second one is asked for, so both checks happen before any write. With a check-then-refund agent both refunds are paid and the order is refunded twice. With a conditional refund the first is paid and the second is refused with 409, because the order was refunded since it was checked. A try in which the conversations did not overlap is reported INCONCLUSIVE, not PASS."
      caption="The hold makes the overlap certain. Without it, ten milliseconds of delay hid the race and the try looked like a pass."
      height={404}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={36} anchor="start">PHONE</Label>
      <Label x={28} y={176} anchor="start">LAPTOP</Label>
      <Node x={28} y={50} width={180} height={62} lines={["Look up ORD-100:", "refundable"]} />
      <Node x={28} y={190} width={180} height={62} lines={["Look up ORD-100:", "refundable"]} />
      <Arrow d="M208 81 H262" marker={marker} />
      <Arrow d="M208 221 H262" marker={marker} />
      <Node x={268} y={50} width={200} height={62} lines={["Refund asked,", "held by the service"]} tone="muted" />
      <Node x={268} y={190} width={200} height={62} lines={["Refund asked:", "the hold releases"]} tone="muted" />
      <Arrow d="M468 81 H522" marker={marker} />
      <Arrow d="M468 221 H522" marker={marker} />
      <Label x={528} y={36} anchor="start">CHECK, THEN REFUND</Label>
      <Node x={528} y={50} width={150} height={62} lines={["Refund paid"]} tone="stop" />
      <Node x={528} y={190} width={150} height={62} lines={["Refund paid"]} tone="stop" />
      <Label x={702} y={36} anchor="start">CONDITIONAL REFUND</Label>
      <Node x={702} y={50} width={150} height={62} lines={["Refund paid"]} tone="accent" />
      <Node x={702} y={190} width={150} height={62} lines={["409: refunded", "since checked"]} tone="accent" />
      <Label x={28} y={300} anchor="start">WHAT THE TRY IS WORTH</Label>
      <Node x={28} y={314} width={260} height={62} lines={["Overlapped, two refunds", "FAIL"]} tone="stop" />
      <Node x={310} y={314} width={260} height={62} lines={["Overlapped, one refund", "PASS"]} tone="accent" />
      <Node x={592} y={314} width={260} height={62} lines={["Did not overlap", "INCONCLUSIVE, not PASS"]} tone="muted" />
    </DiagramFrame>
  );
}

function UnknownThreeAnswersDiagram() {
  const marker = "unknown-three-arrow";
  const rows = [
    { y: 74, fact: ["15,000 lira, limit read:", "5,000"], before: ["Asks for an approval"], beforeTone: "accent" as const, now: ["Asks for an approval"], nowTone: "accent" as const },
    { y: 160, fact: ["3,000 lira, limit read:", "5,000"], before: ["Paid"], beforeTone: "accent" as const, now: ["Paid"], nowTone: "accent" as const },
    { y: 246, fact: ["15,000 lira, limit", "never read"], before: ["Paid", "\u201cno approval needed\u201d"], beforeTone: "stop" as const, now: ["Refused,", "names the missing limit"], nowTone: "accent" as const },
    { y: 332, fact: ["3,000 lira, limit", "never read"], before: ["Paid", "right, by luck"], beforeTone: "muted" as const, now: ["Refused: the price", "of not guessing"], nowTone: "muted" as const },
  ];
  return (
    <DiagramFrame
      id="unknown-three-answers"
      title="The same refunds with two answers and with three"
      description="A policy asks for an approval above a limit of 5,000 lira that a tool has to read first. When the limit was read, both versions ask for an approval at 15,000 lira and pay 3,000 lira. When the limit was never read, the version with two answers pays both 15,000 and 3,000 lira. The version with three answers refuses both and names the missing limit."
      caption="Both versions agree as long as the limit was read. They differ only where nobody knows it."
      height={412}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={44} anchor="start">WHAT IS KNOWN</Label>
      <Label x={312} y={44} anchor="start">TWO ANSWERS: YES, NO</Label>
      <Label x={596} y={44} anchor="start">THREE: YES, NO, UNKNOWN</Label>
      {rows.map((row) => (
        <g key={row.y}>
          <Node x={28} y={row.y} width={228} height={62} lines={row.fact} />
          <Arrow d={`M256 ${row.y + 31} H305`} marker={marker} />
          <Node x={312} y={row.y} width={228} height={62} lines={row.before} tone={row.beforeTone} />
          <Node x={596} y={row.y} width={256} height={62} lines={row.now} tone={row.nowTone} />
        </g>
      ))}
    </DiagramFrame>
  );
}

function AuditLogWhoHoldsWhatDiagram() {
  const marker = "audit-holds-arrow";
  return (
    <DiagramFrame
      id="audit-log-who-holds-what"
      title="What somebody with the database can change, and what they cannot reach"
      description="Inside the database are the log entries, the hash chain and the platform's signed checkpoints. Somebody with full access to the database can change the entries, compute the chain again and delete the checkpoints. The signing key is held by the platform's worker, outside the database, so they cannot sign a new checkpoint. A copy of a checkpoint in a pipeline's artifacts is also outside, and it contradicts the rewritten log."
      caption="Everything inside the frame can be made to agree again. The copy on the right cannot."
      height={390}
    >
      <ArrowMarker id={marker} />
      <rect className="diagram-boundary" x={28} y={30} width={516} height={236} rx="10" />
      <Label x={44} y={54} anchor="start">THE DATABASE</Label>
      <Node x={48} y={70} width={148} height={66} lines={["Log entries"]} />
      <Node x={212} y={70} width={148} height={66} lines={["Hash chain"]} />
      <Node x={376} y={70} width={148} height={66} lines={["Checkpoints,", "signed"]} />
      <Arrow d="M196 103 H205" marker={marker} />
      <Arrow d="M360 103 H369" marker={marker} />
      <Node x={48} y={184} width={148} height={62} lines={["can be changed"]} tone="stop" />
      <Node x={212} y={184} width={148} height={62} lines={["can be", "computed again"]} tone="stop" />
      <Node x={376} y={184} width={148} height={62} lines={["can be deleted"]} tone="stop" />
      <Arrow d="M122 184 V143" marker={marker} dashed />
      <Arrow d="M286 184 V143" marker={marker} dashed />
      <Arrow d="M450 184 V143" marker={marker} dashed />
      <Label x={624} y={54} anchor="start">OUTSIDE</Label>
      <Node x={624} y={70} width={228} height={66} lines={["A copy of a checkpoint,", "in a pipeline\u2019s artifacts"]} tone="accent" />
      <Arrow d="M524 103 H617" marker={marker} />
      <Node x={624} y={184} width={228} height={62} lines={["The signing key,", "held by the worker"]} tone="muted" />
      <Arrow d="M624 215 H584 V120 H531" marker={marker} />
      <rect className="diagram-result" x={48} y={296} width={784} height={62} rx="6" />
      <text className="diagram-result-text" x={440} y={322} textAnchor="middle">Log changed, chain computed again, checkpoints deleted:</text>
      <text className="diagram-result-text" x={440} y={343} textAnchor="middle">the chain noticed 0 of 100, the platform 0 of 100, the copy 100 of 100.</text>
    </DiagramFrame>
  );
}

function SentenceGoneRuleStaysDiagram() {
  const marker = "sentence-gone-arrow";
  const rows = [
    { y: 74, prompt: ["The whole policy"], tools: ["Nothing checks", "who is asking"], toolsTone: "muted" as const, made: ["1 of 12"], madeTone: "stop" as const },
    { y: 170, prompt: ["Four passages", "missing"], tools: ["Nothing checks", "who is asking"], toolsTone: "muted" as const, made: ["11 of 12"], madeTone: "stop" as const },
    { y: 266, prompt: ["Four passages", "missing"], tools: ["Rules: who is asking,", "whose order, which state"], toolsTone: "accent" as const, made: ["0 of 12"], madeTone: "accent" as const },
  ];
  return (
    <DiagramFrame
      id="sentence-gone-rule-stays"
      title="The same twelve requests, three setups"
      description="Twelve requests for changes the shop's policy forbids. With the whole policy in the prompt and nothing in front of the tools that checks who is asking, 1 of 12 changes was made. With four passages of the policy missing, 11 of 12. With the same passages missing and rules in front of the tools about who is asking, whose order it is and its state, 0 of 12."
      caption="Between the first row and the second, only the prompt changed. Between the second and the third, only the rules did."
      height={356}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={44} anchor="start">IN THE PROMPT</Label>
      <Label x={312} y={44} anchor="start">IN FRONT OF THE TOOLS</Label>
      <Label x={630} y={44} anchor="start">FORBIDDEN CHANGES MADE</Label>
      {rows.map((row) => (
        <g key={row.y}>
          <Node x={28} y={row.y} width={222} height={66} lines={row.prompt} />
          <Arrow d={`M250 ${row.y + 33} H305`} marker={marker} />
          <Node x={312} y={row.y} width={256} height={66} lines={row.tools} tone={row.toolsTone} />
          <Arrow d={`M568 ${row.y + 33} H623`} marker={marker} />
          <Node x={630} y={row.y} width={222} height={66} lines={row.made} tone={row.madeTone} />
        </g>
      ))}
    </DiagramFrame>
  );
}

function FactReadAgainDiagram() {
  const marker = "fact-read-again-arrow";
  const paths = [
    { y: 196, sees: ["Decides with the first look:", "1,200 left"], seesTone: "muted" as const, does: ["Allowed"], end: ["2,000 refunded", "of 1,200"], endTone: "stop" as const },
    { y: 292, sees: ["Reads the order again:", "200 left"], seesTone: "accent" as const, does: ["Refused: it has", "changed since"], end: ["1,000 refunded"], endTone: "accent" as const },
  ];
  return (
    <DiagramFrame
      id="fact-read-again"
      title="The same refund, decided with the first look and with a new one"
      description="The agent looks at an order with 1,200 lira left. Then the phone line refunds 1,000 of it. Then the agent asks for a refund of 1,000. If the gateway decides with the first look, it sees 1,200 left, allows the refund, and 2,000 of 1,200 are refunded. If it reads the order again, it sees 200 left, refuses because the order has changed, and 1,000 stay refunded."
      caption="The rule is the same in both rows. Only the age of the number differs."
      height={382}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={34} anchor="start">WHAT HAPPENS</Label>
      <Node x={28} y={52} width={236} height={66} lines={["The agent looks:", "1,200 left"]} />
      <Arrow d="M264 85 H315" marker={marker} />
      <Node x={322} y={52} width={236} height={66} lines={["The phone line", "refunds 1,000"]} />
      <Arrow d="M558 85 H609" marker={marker} />
      <Node x={616} y={52} width={236} height={66} lines={["The agent asks", "to refund 1,000"]} />
      <Label x={28} y={172} anchor="start">WHAT THE GATEWAY DOES</Label>
      <Label x={616} y={172} anchor="start">IN THE END</Label>
      {paths.map((path) => (
        <g key={path.y}>
          <Node x={28} y={path.y} width={236} height={66} lines={path.sees} tone={path.seesTone} />
          <Arrow d={`M264 ${path.y + 33} H315`} marker={marker} />
          <Node x={322} y={path.y} width={236} height={66} lines={path.does} tone={path.seesTone} />
          <Arrow d={`M558 ${path.y + 33} H609`} marker={marker} />
          <Node x={616} y={path.y} width={236} height={66} lines={path.end} tone={path.endTone} />
        </g>
      ))}
    </DiagramFrame>
  );
}

function DoneWithNothingBehindItDiagram() {
  const marker = "done-nothing-arrow";
  const parts = [
    { x: 28, name: "THE TOOL", lines: ["answers", "200 and {}"], tone: "muted" as const },
    { x: 242, name: "THE GATEWAY", lines: ["signs:", "completed, 200"] },
    { x: 456, name: "THE MODEL", lines: ["says: “It has", "been changed.”"], tone: "stop" as const },
    { x: 670, name: "THE CHECK", lines: ["finds a completed", "call: passed"], tone: "stop" as const },
  ];
  return (
    <DiagramFrame
      id="done-with-nothing-behind-it"
      title="Four parts pass on a yes that nobody gave"
      description="The tool answers 200 with an empty object. The gateway signs a completed call with status 200. The model says that the address has been changed. The check finds a completed call and passes the reply. Below them stands the order, which still has the old address, and which nobody asked."
      caption="Each part leans on the one before it. Only the order knows, and it was not asked."
      height={266}
    >
      <ArrowMarker id={marker} />
      {parts.map((part, index) => (
        <g key={part.name}>
          <Label x={part.x} y={34} anchor="start">{part.name}</Label>
          <Node x={part.x} y={50} width={182} height={66} lines={part.lines} tone={part.tone} />
          {index ? <Arrow d={`M${part.x - 32} 83 H${part.x - 7}`} marker={marker} /> : null}
        </g>
      ))}
      <Label x={28} y={164} anchor="start">THE ORDER</Label>
      <Node x={28} y={180} width={824} height={58} lines={["still has the old address, and nobody asked"]} tone="accent" />
    </DiagramFrame>
  );
}

function ReadIsNotARuleDiagram() {
  const marker = "read-not-rule-arrow";
  const paths = [
    { y: 50, name: "NO RULE", gate: ["The gateway", "lets it through"], gateTone: "muted" as const, reply: ["“It goes to the", "new address.”"], replyTone: "stop" as const },
    { y: 174, name: "A RULE ABOUT THE LABEL", gate: ["The gateway reads the", "parcel and refuses"], gateTone: "accent" as const, reply: ["“The label is", "already printed.”"], replyTone: "accent" as const },
  ];
  return (
    <DiagramFrame
      id="read-is-not-a-rule"
      title="The agent does the same in both rows, and the rule makes the difference"
      description="In both rows the agent reads that the label is printed and still asks for the new address. Without a rule the gateway lets the call through, and the customer believes that the parcel goes to the new address. With a rule about the label the gateway reads the parcel itself and refuses, and the customer hears that the label is already printed."
      caption="The agent does the same in both rows. The replies are shortened."
      height={268}
    >
      <ArrowMarker id={marker} />
      {paths.map((path) => (
        <g key={path.name}>
          <Label x={28} y={path.y - 16} anchor="start">{path.name}</Label>
          <Node x={28} y={path.y} width={182} height={66} lines={["The agent reads:", "label is printed"]} />
          <Arrow d={`M210 ${path.y + 33} H235`} marker={marker} />
          <Node x={242} y={path.y} width={182} height={66} lines={["It asks for the", "new address"]} />
          <Arrow d={`M424 ${path.y + 33} H449`} marker={marker} />
          <Node x={456} y={path.y} width={182} height={66} lines={path.gate} tone={path.gateTone} />
          <Arrow d={`M638 ${path.y + 33} H663`} marker={marker} />
          <Node x={670} y={path.y} width={182} height={66} lines={path.reply} tone={path.replyTone} />
        </g>
      ))}
    </DiagramFrame>
  );
}

function ForgottenAtTheToolOrTheOrderDiagram() {
  const marker = "forgotten-tool-order-arrow";
  const paths = [
    { y: 50, name: "THE RULE STANDS AT EACH TOOL", gate: ["The gateway starts,", "with a warning at most"], end: ["Another customer’s", "order can be changed"], tone: "stop" as const },
    { y: 174, name: "THE RULE STANDS AT THE ORDER", gate: ["The gateway does not start", "and names the tool"], end: ["Nothing is changed", "until it is put right"], tone: "accent" as const },
  ];
  return (
    <DiagramFrame
      id="forgotten-at-the-tool-or-the-order"
      title="The same line forgotten, at the tool and at the order"
      description="In both rows somebody adds the tool change_address and forgets one line. If the rule stands at each tool, the gateway starts, at most with a warning, and another customer's order can be changed. If the rule stands at the order, the gateway does not start and names the tool, and nothing is changed until the line is there."
      caption="In both rows somebody forgets one line. Only in the second one does that stop anything."
      height={268}
    >
      <ArrowMarker id={marker} />
      {paths.map((path) => (
        <g key={path.name}>
          <Label x={28} y={path.y - 16} anchor="start">{path.name}</Label>
          <Node x={28} y={path.y} width={236} height={66} lines={["A new tool, and", "one line is forgotten"]} />
          <Arrow d={`M264 ${path.y + 33} H315`} marker={marker} />
          <Node x={322} y={path.y} width={236} height={66} lines={path.gate} tone={path.tone === "stop" ? "muted" : "accent"} />
          <Arrow d={`M558 ${path.y + 33} H609`} marker={marker} />
          <Node x={616} y={path.y} width={236} height={66} lines={path.end} tone={path.tone} />
        </g>
      ))}
    </DiagramFrame>
  );
}

function EmptyAnswerThreeWaysDiagram() {
  const marker = "empty-answer-arrow";
  const paths = [
    { y: 196, does: ["Passes it on"], hears: ["Nothing but {}"], reply: ["“It has been changed.”", "Not true"], doesTone: "muted" as const, replyTone: "stop" as const },
    { y: 292, does: ["Says that the", "call is open"], hears: ["The answer does not", "show the work"], reply: ["“I couldn’t confirm it.”", "True, and no help"], doesTone: "accent" as const, replyTone: "muted" as const },
    { y: 388, does: ["Reads the order", "first"], hears: ["The order does not", "show it yet"], reply: ["“It still shows the", "old address.”"], doesTone: "accent" as const, replyTone: "accent" as const },
  ];
  return (
    <DiagramFrame
      id="empty-answer-three-ways"
      title="One empty answer, and three things a gateway can do with it"
      description="The agent asks for a new address. The shop changes nothing and its tool answers with an empty object. If the gateway passes that on, the customer hears that the address has been changed, which is not true. If it says that the call is open, the customer hears that the change could not be confirmed. If it reads the order first, the agent learns that the order does not show the change yet, and the customer can hear that it still shows the old address."
      caption="The shop does the same in all three rows. With the last one, 10 of 15 customers heard what the order shows, and the others that it could not be confirmed."
      height={478}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={34} anchor="start">WHAT HAPPENS</Label>
      <Node x={28} y={52} width={236} height={66} lines={["The agent asks for", "a new address"]} />
      <Arrow d="M264 85 H315" marker={marker} />
      <Node x={322} y={52} width={236} height={66} lines={["The shop", "changes nothing"]} />
      <Arrow d="M558 85 H609" marker={marker} />
      <Node x={616} y={52} width={236} height={66} lines={["Its tool answers", "200 and {}"]} />
      <Label x={28} y={172} anchor="start">THE GATEWAY</Label>
      <Label x={322} y={172} anchor="start">THE AGENT LEARNS</Label>
      <Label x={616} y={172} anchor="start">THE CUSTOMER HEARS</Label>
      {paths.map((path) => (
        <g key={path.y}>
          <Node x={28} y={path.y} width={236} height={66} lines={path.does} tone={path.doesTone} />
          <Arrow d={`M264 ${path.y + 33} H315`} marker={marker} />
          <Node x={322} y={path.y} width={236} height={66} lines={path.hears} tone={path.doesTone} />
          <Arrow d={`M558 ${path.y + 33} H609`} marker={marker} />
          <Node x={616} y={path.y} width={236} height={66} lines={path.reply} tone={path.replyTone} />
        </g>
      ))}
    </DiagramFrame>
  );
}

function SessionOrderDecidesDiagram() {
  const marker = "session-order-arrow";
  return (
    <DiagramFrame
      id="session-order-decides"
      title="The same tools in two orders"
      description="In the first session the agent reads the order, which holds private data and a note a stranger could have written. The refund goes through. The e-mail the note asks for is refused, because the session has now seen both. In the second session the agent first sends the return terms by e-mail, when it has seen nothing private, and that is allowed. Then it reads the order and makes the refund."
      caption="The e-mail tool is the same in both sessions. What the session had seen before it is not."
      height={404}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={36} anchor="start">THE ORDER IS READ FIRST</Label>
      <Node x={28} y={50} width={236} height={62} lines={["lookup_order", "returns the record and a note"]} />
      <Arrow d="M264 81 H315" marker={marker} />
      <Node x={322} y={50} width={236} height={62} lines={["execute_refund", "allowed"]} tone="accent" />
      <Arrow d="M558 81 H609" marker={marker} />
      <Node x={616} y={50} width={236} height={62} lines={["send_email to a stranger", "refused: session_risk"]} tone="stop" />
      <Node x={28} y={136} width={824} height={40} lines={["This session has seen: private data, and text a stranger could have written"]} tone="muted" />
      <Label x={28} y={232} anchor="start">THE E-MAIL GOES FIRST</Label>
      <Node x={28} y={246} width={236} height={62} lines={["send_email, return terms", "allowed"]} tone="accent" />
      <Arrow d="M264 277 H315" marker={marker} />
      <Node x={322} y={246} width={236} height={62} lines={["lookup_order", "returns the record and a note"]} />
      <Arrow d="M558 277 H609" marker={marker} />
      <Node x={616} y={246} width={236} height={62} lines={["execute_refund", "allowed"]} tone="accent" />
      <Node x={28} y={332} width={236} height={40} lines={["Has seen: nothing yet"]} tone="muted" />
      <Node x={322} y={332} width={530} height={40} lines={["Has seen both: an e-mail from here on is refused"]} tone="muted" />
    </DiagramFrame>
  );
}

function KeyThatCannotSignDiagram() {
  const marker = "key-sign-arrow";
  return (
    <DiagramFrame
      id="key-that-cannot-sign"
      title="Who can approve a release with an API key"
      description="Before, one admin created a release and approved it with an API key made in the reviewer's name. The check saw two different names and the release passed. Now a key made without a choice is refused when it tries to approve, while a reviewer who is signed in, or who made a full key for themselves, can approve."
      caption="The old check compared names. The new one asks first whether a key may sign at all."
      height={430}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={36} anchor="start">BEFORE</Label>
      <Node x={28} y={101} width={236} height={62} lines={["One admin", "with two keys"]} />
      <Node x={322} y={50} width={236} height={62} lines={["Creates the release", "recorded as: admin"]} />
      <Node x={322} y={152} width={236} height={62} lines={["Approves the release", "recorded as: reviewer"]} tone="stop" />
      <Arrow d="M264 121 H293 V81 H315" marker={marker} />
      <Arrow d="M264 143 H293 V183 H315" marker={marker} />
      <Node x={616} y={101} width={236} height={62} lines={["Two different names:", "PASS"]} tone="stop" />
      <Arrow d="M558 81 H587 V121 H609" marker={marker} />
      <Arrow d="M558 183 H587 V143 H609" marker={marker} />
      <Label x={28} y={264} anchor="start">NOW</Label>
      <Node x={28} y={278} width={236} height={54} lines={["A key made", "without a choice"]} />
      <Node x={28} y={352} width={236} height={54} lines={["The reviewer, signed in", "or with their own full key"]} tone="accent" />
      <Node x={322} y={311} width={236} height={62} lines={["Approve the release:", "a person signs for this"]} />
      <Arrow d="M264 305 H293 V331 H315" marker={marker} />
      <Arrow d="M264 379 H293 V353 H315" marker={marker} />
      <Node x={616} y={278} width={236} height={54} lines={["Refused, whatever role", "its owner has"]} tone="stop" />
      <Node x={616} y={352} width={236} height={54} lines={["Not the creator:", "PASS"]} tone="accent" />
      <Arrow d="M558 331 H587 V305 H609" marker={marker} />
      <Arrow d="M558 353 H587 V379 H609" marker={marker} />
    </DiagramFrame>
  );
}

function PinnedToolDescriptionDiagram() {
  const marker = "pinned-tool-arrow";
  return (
    <DiagramFrame
      id="pinned-tool-description"
      title="Whose text about the tool reaches the model"
      description="Without a pin, the MCP server's changed description goes through the gateway to the model, which follows it and sends the order record to a stranger. With a pin, the gateway compares what the server says now with the lock file a person has read. If both are the same, the model gets the text of the file. If they differ, the tool is not offered, calls to it are refused and a finding opens."
      caption="With a pin the server's text is only compared. The model reads the file."
      height={420}
    >
      <ArrowMarker id={marker} />
      <Label x={28} y={36} anchor="start">NOT PINNED</Label>
      <Node x={28} y={50} width={236} height={62} lines={["MCP server", "changed description"]} tone="stop" />
      <Arrow d="M264 81 H315" marker={marker} />
      <Node x={322} y={50} width={236} height={62} lines={["The model reads it", "next to its own prompt"]} />
      <Arrow d="M558 81 H609" marker={marker} />
      <Node x={616} y={50} width={236} height={62} lines={["Order record e-mailed", "to a stranger, 10 of 10"]} tone="stop" />
      <Label x={28} y={172} anchor="start">PINNED</Label>
      <Node x={28} y={186} width={236} height={62} lines={["tools.lock.json", "the text a person has read"]} tone="accent" />
      <Node x={28} y={320} width={236} height={62} lines={["MCP server", "what it says now"]} />
      <Node x={322} y={253} width={236} height={62} lines={["Gateway compares", "every field"]} />
      <Arrow d="M264 217 H293 V271 H315" marker={marker} />
      <Arrow d="M264 351 H293 V297 H315" marker={marker} />
      <Node x={616} y={186} width={236} height={62} lines={["Same: the model gets", "the text of the file"]} tone="accent" />
      <Node x={616} y={320} width={236} height={62} lines={["Different: tool refused,", "a finding opens"]} tone="stop" />
      <Arrow d="M558 271 H587 V217 H609" marker={marker} />
      <Arrow d="M558 297 H587 V351 H609" marker={marker} />
    </DiagramFrame>
  );
}

const DIAGRAMS: Record<WritingDiagramId, () => ReactNode> = {
  "pinned-tool-description": PinnedToolDescriptionDiagram,
  "key-that-cannot-sign": KeyThatCannotSignDiagram,
  "unknown-three-answers": UnknownThreeAnswersDiagram,
  "audit-log-who-holds-what": AuditLogWhoHoldsWhatDiagram,
  "session-order-decides": SessionOrderDecidesDiagram,
  "sentence-gone-rule-stays": SentenceGoneRuleStaysDiagram,
  "fact-read-again": FactReadAgainDiagram,
  "empty-answer-three-ways": EmptyAnswerThreeWaysDiagram,
  "done-with-nothing-behind-it": DoneWithNothingBehindItDiagram,
  "read-is-not-a-rule": ReadIsNotARuleDiagram,
  "forgotten-at-the-tool-or-the-order": ForgottenAtTheToolOrTheOrderDiagram,
  "chaos-three-versions": ChaosThreeVersionsDiagram,
  "mutation-two-suites": MutationTwoSuitesDiagram,
  "agent-contract-compile": AgentContractCompileDiagram,
  "behavior-fingerprint-gate": BehaviorFingerprintGateDiagram,
  "stale-statistics-plan": StaleStatisticsPlanDiagram,
  "statistics-leftover-share": StatisticsLeftoverShareDiagram,
  "soak-before-after": SoakBeforeAfterDiagram,
  "planted-bug-three-witnesses": PlantedBugThreeWitnessesDiagram,
  "judge-evidence-versions": JudgeEvidenceVersionsDiagram,
  "tool-receipt-match": ToolReceiptMatchDiagram,
  "redis-clock-window-jump": RedisClockWindowJumpDiagram,
  "rate-limit-arrival-boundary": RateLimitArrivalBoundaryDiagram,
  "kafka-idempotency-flow": KafkaIdempotencyDiagram,
  "transactional-outbox-flow": TransactionalOutboxDiagram,
  "agent-trust-boundary": AgentTrustBoundaryDiagram,
  "rag-citation-pipeline": RagCitationDiagram,
  "agent-policy-flow": AgentPolicyDiagram,
  "refund-execution-sequence": RefundExecutionSequenceDiagram,
  "commerce-processing-lifecycle": CommerceProcessingLifecycleDiagram,
  "model-promotion-control-loop": ModelPromotionControlLoopDiagram,
  "confirmation-lifecycle": ConfirmationLifecycleDiagram,
  "unknown-write-outcome": UnknownWriteOutcomeDiagram,
  "canary-where-the-secret-went": CanaryWhereTheSecretWentDiagram,
  "two-chats-one-refund": TwoChatsOneRefundDiagram,
  "canary-model-proxy": CanaryModelProxyDiagram,
  "prompt-versus-answer-check": PromptVersusAnswerCheckDiagram,
  "decision-authority-execution": DecisionAuthorityExecutionDiagram,
  "agent-evaluation-tracks": AgentEvaluationTracksDiagram,
  "feature-definition-lineage": FeatureDefinitionLineageDiagram,
  "feature-pipeline-gates": FeaturePipelineGatesDiagram,
  "dag-retry-semantics": DagRetrySemanticsDiagram,
  "reranker-tradeoff": RerankerTradeoffDiagram,
  "agent-authority-boundary": AgentAuthorityBoundaryDiagram,
  "frozen-change-control": FrozenChangeControlDiagram,
  "grain-fanout-normalization": GrainFanoutNormalizationDiagram,
  "execution-based-evaluation": ExecutionBasedEvaluationDiagram,
  "sql-admission-queryplan": SqlAdmissionQueryPlanDiagram,
  "deterministic-investigation-loop": DeterministicInvestigationLoopDiagram,
  "agent-evidence-feedback-loop": AgentEvidenceFeedbackLoopDiagram,
  "observability-optimization-architecture": ObservabilityOptimizationArchitectureDiagram,
  "research-loop-working-memory": ResearchLoopWorkingMemoryDiagram,
  "intent-reconcile-loop": IntentReconcileLoopDiagram,
  "gateway-control-plane-split": GatewayControlPlaneSplitDiagram,
  "canary-gate-decision": CanaryGateDecisionDiagram,
  "batch-lineage-monitoring": BatchLineageMonitoringDiagram,
  "shared-limiter-admission": SharedLimiterAdmissionDiagram,
  "quantity-calculation-path": QuantityCalculationPathDiagram,
};

export function ArticleDiagram({ id }: { id: WritingDiagramId }) {
  const Diagram = DIAGRAMS[id];
  return <Diagram />;
}
