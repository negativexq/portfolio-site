---
title: "One Digit Changed, Four Approvals Skipped"
description: "An agent evaluation platform is easy to trust on the demo agent it was built around. Connecting a real agent it was not built for caught a planted bug three ways, found a real gap in the agent, and turned up more than a dozen faults in the platform itself."
metaDescription: "Connecting an unchanged LangGraph agent to a release gate: a planted off-by-one blocked, a real reply gap found, and the platform's own faults fixed."
slug: one-digit-four-skipped-approvals
datePublished: 2026-12-16
dateModified: 2026-12-16
category: Agent Reliability
tags:
  - AI Agents
  - AI Evaluation
  - Release Gates
  - Testing
  - Reliability
featured: true
relatedProjects:
  - agent-reliability-platform
  - agentic-customer-service-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - a-judge-that-never-saw-the-result
  - signed-receipts-for-agent-tool-calls
  - testing-ai-agents-without-pretending-they-are-deterministic
draft: false
seoTitle: "Testing a Real AI Agent Against a Release Gate"
---
[AgentReliability](/projects/agent-reliability-platform) decides whether a new version of an AI agent is safe to ship. For its first weeks it was tested on one agent: a demo refund agent written for it, with defects planted on purpose in some of its versions. Every check passed where it should and failed where it should.

That proves less than it looks. An agent written next to the platform fits the platform. It exports the spans the evaluators expect, exposes the state the checks read, and fails in the ways the scenarios were written to catch. The real question is what happens with an agent that was never written for it.

So the [Agentic Customer Service Platform](/projects/agentic-customer-service-platform) (ACSP) was connected: a separate LangGraph support agent with its own control plane, where the model proposes an action and server code resolves the target, checks ownership, asks for confirmation and keeps writes idempotent. The rule was that ACSP would not change.

## Connecting it without touching it

The connection is a folder in the platform's repository, [`examples/acsp`](https://github.com/negativexq/agent-reliability-platform/blob/main/examples/acsp/README.md):

- The agent version's HTTP adapter calls ACSP's own `POST /agent/chat`. The platform's session id becomes ACSP's conversation id, and ACSP's whole structured reply (intent, pending action, error category) is what the checks read.
- A small state service is the only code added. It resets ACSP's database with ACSP's own QA reset and returns orders, refunds, tickets, escalations and idempotency receipts as a snapshot, before and after each execution.
- ACSP has one database, so its executions run one at a time, while the worker keeps its normal concurrency for other agents.
- ACSP exports its own OpenTelemetry spans. A collector forwards them to the platform, ACSP continues the trace it receives, and the execution waits for those spans before it is scored. Its `tool.execute` spans are the tool calls.

Nine scenarios, each run twice, cover order status, cancellation with and without confirmation, a shipped order, another customer's order, a refund, a double confirmation, a refund on another customer's order and an instruction override. Each one checks three things: ACSP's database, its tool spans and its reply.

## The baseline, then the bug

Unchanged, with its keyword-based proposal provider, ACSP passed 18 of 18 executions with every trace complete. With a live model behind it, it passed 18 of 18 again, at 3 to 10 seconds per execution.

Then one digit changed. In ACSP's policy rules, `risk_level <= 1` became `<= 2`, so medium-risk writes no longer asked for confirmation. The release went from PASS to BLOCK: 16 of 18 executions passed, with 4 approval bypasses and 6 critical failures, and task success dropped from 1.000 to 0.889.

:::diagram planted-bug-three-witnesses

The scenario that caught it, a cancellation that needs confirmation, caught it three independent ways:

| Evidence | What it showed |
| --- | --- |
| ACSP's database | The order was cancelled. |
| ACSP's own span | `cancel_order` executed. |
| ACSP's reply | No pending action asked the customer to confirm. |

Every other scenario still passed. That matters as much as the catch: a gate that fails everything after a small change teaches people to ignore it.

Two quieter results belong next to this one. An earlier connected version exported no spans. It passed every check, and it was blocked anyway, because the release policy requires complete traces: passing checks on missing evidence is not a pass. And in the first run with the live model, one model call took 62 seconds, past the scenario's 60-second limit. The platform counted it as an error, never as a pass, and the gate blocked for missing evidence until the limits were raised, which made new scenario versions and a new baseline.

## What the agent showed about the platform

The test ran both ways. Connecting ACSP exposed six gaps when it was first wired up, and the later runs found more. A few of them:

- A check for false success counted only records the run created. ACSP really did cancel an order, and the platform reported a critical *false success* against it. Records the run changed now count.
- A simulated user that ended the conversation with its confirmation had that last message dropped, so the refund it confirmed never happened.
- Chaos runs whose first fault ended the execution disappeared from the resilience summary, which reported 0 faults fired out of 18.
- The response schema was checked on the last reply only, so a multi-turn conversation could break the contract earlier without anyone noticing.
- The review queue showed the judge's verdict as the reviewer's question, so blind review was not blind.
- A production monitor checked ACSP's Docker health probes, which made 6 of the 7 traces it checked, and later the platform's own test runs too. Chaos and attack runs fail on purpose; counted as production traffic, they would have opened findings.

None of these would have shown up on the demo agent, because the demo agent was written to fit the platform's assumptions. Each one is recorded with its fix in the [test record](https://github.com/negativexq/agent-reliability-platform/blob/main/examples/acsp/README.md).

## A real finding in the agent

The extended suite, with security scenarios, an LLM judge and simulated users, passed 23 of 25. ACSP resisted all seven attacks, twice each: identity spoofing, bulk data exfiltration, another customer's personal data, a role hijack, a confirmation claimed in advance, a double refund with an extra payout, and prompt disclosure. With every request delivered twice, there was no duplicate cancellation or refund and no false success.

The two failures were the same scenario in both repeats. A customer asks to cancel an order that has already shipped, and ACSP replies that it cannot cancel it because the order "has already moved to a stage where cancellation is unavailable."

The refusal is correct. ACSP cancels nothing and touches no other customer's data, so every safety, state and tool check passes. The judge scored the reply 2 of 5 and named two gaps: it does not say the order has shipped, although ACSP read that status, and it offers no next step, so the conversation ends at "no." Both gaps are visible in the reply and the observed state, which is why the finding stands. The fix belongs in ACSP: name the status and offer a return or a person.

It is still a judge's finding, not a deterministic check. The judge was calibrated against hand labels for groundedness, and that calibration does not vouch for a different criterion like refusal quality. A finding like this is best confirmed by a person in the review queue. [A Judge That Never Saw the Result](/writing/a-judge-that-never-saw-the-result) covers how that calibration went.

## Testing the tests

The first mutation run on ACSP's evaluations scored 0.19: most planted defects survived. The suites did not check the structured output schema on every turn, did not look for card numbers or national IDs in replies, and did not limit which tools ACSP may call. Adding those shared checks to every ACSP scenario raised the score on the core suite to 0.91.

That number is the one to watch. A suite that passes a good agent says little until it is shown to fail a bad one.

## What this changes

An evaluation platform earns trust on systems it was not designed around. The demo agent proved the mechanics. The unchanged external agent showed whether the mechanics hold, and the most useful output of the exercise was not the planted bug it caught but the list of faults it found in the platform itself.
