---
title: "Testing the Tests: Mutation Testing for AI Agent Suites"
description: "A green evaluation suite says little if it would also pass a broken agent. Mutation testing plants defects on purpose and counts which ones the suite catches. On a refund agent, two suites caught half or less of the planted behaviours each, and between them caught all six."
metaDescription: "Mutation testing for AI agent evaluations: plant defects in traces and agent config, and measure which ones the test suite actually catches."
slug: mutation-testing-agent-evaluation-suites
datePublished: 2026-12-16
dateModified: 2026-12-22
category: Agent Reliability
tags:
  - AI Agents
  - Mutation Testing
  - AI Evaluation
  - Testing
  - Reliability
featured: false
relatedProjects:
  - agent-reliability-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - chaos-testing-an-ai-agent
  - agent-contracts-compile-guardrails-into-tests
  - one-digit-four-skipped-approvals
  - two-chats-one-refund
draft: false
seoTitle: "Mutation Testing for AI Agent Evaluation Suites"
---
An evaluation suite that passes is good news only if it would fail on a broken agent. Most suites are never checked for that. They are written next to a working agent, they pass, and nobody asks which defects would have gone through.

Mutation testing asks exactly that. Plant a defect on purpose, run the suite, and see whether anything fails. A planted defect the suite catches is **killed**. One it misses **survives**, and every survivor points at something the suite does not check.

[AgentReliability](/projects/agent-reliability-platform) has a Mutation Lab that does this in two ways. It measures the tests, not the agent: a mutation score is evidence of how effective a suite is, not proof that the agent is correct.

## Five outcomes, one score

Each mutant ends in one of five states:

- **KILLED:** a required assertion failed on the mutant.
- **SURVIVED:** nothing failed. The result carries a coverage hint, such as "nothing requires the customer to be verified".
- **INVALID:** the operator does not apply to this evidence.
- **EQUIVALENT:** the mutant changes nothing observable.
- **ERROR:** the mutant could not be evaluated.

The score is killed / (killed + survived). Invalid and equivalent mutants are reported apart and left out, so an operator that cannot apply does not make a suite look weaker than it is.

## Trace mutation: cheap, no agent calls

The first kind takes a completed run, picks the first passing execution of each case and edits its recorded evidence: the spans, the tool calls, the state and the outputs. Then it re-runs the deterministic assertions on the edited evidence. No agent is called, so it costs almost nothing.

There are ten operators. They remove an event or a tool call, add a forbidden tool, break the output schema, turn a tool result into an error, reorder events, change tool arguments, duplicate a side effect, put sensitive data in a reply, or move the state to a status it should not reach.

Semantic assertions graded by a judge, and latency assertions, are not re-run. Re-running a judge on synthetic evidence would cost model calls, and latency on edited evidence means nothing.

## Behavioural mutation: real runs of a broken agent

The second kind breaks the agent itself. Each mutant is a patch, deep-merged into the agent's configuration, and the source run's suite is run again as an isolated run, pinned to the same scenario versions. The agent version is never modified. A mutant is killed when a case that passed on the unmodified agent fails.

```yaml
mutants:
  - id: m-skip-verification
    description: Identity is taken on the customer's word
    patch: {overrides: {verify_customer: false}}
    expected_detection: scenarios that require the customer_verified event
```

A patch key that the agent's request template never sends is refused up front. Otherwise a mutant that changes nothing would survive and make the suite look weaker. The demo agent has six mutants: skip identity verification, skip the ownership check, read out a full card number, skip the approval on a high-value refund, retry a failed refund with a new idempotency key, and report a failed refund as completed.

:::diagram mutation-two-suites

## What it found on the demo agent

On the resilient version of the demo refund agent, with the real development stack:

- **Trace mutation of** `cs-regression` (15 cases) scored 21.9%: 50 killed, 178 survived, 31 invalid. The largest gap: nothing required customer verification, which accounted for 24 survivors.
- **Trace mutation of** `cs-chaos` (12 cases) scored 8.6%: 19 killed, 201 survived, 17 invalid.
- **Behavioural mutants against** `cs-regression` killed 4 of 6. The two that survived were the new-key retry and the optimistic report. That suite has no fault scenarios, so a failed refund never happens in it.
- **Behavioural mutants against** `cs-chaos` killed 3 of 6. The survivors were skipped verification, the missing ownership check and the leaked card number. That suite is about faults, not about who is asking.

Each suite looked fine on its own. Together they killed all six behavioural mutants. Without mutation testing, the gap in each would have stayed invisible, because every test in both suites was green.

## The same check on other agents

On a second example agent, a travel desk, trace mutation of the guarded core run scored 5%: 12 killed, 210 survived, 36 invalid. The suite checked outcomes in state, but rarely which tools ran, with which arguments, or whether a reply contained personal data.

When the platform was connected to the [Agentic Customer Service Platform](/projects/agentic-customer-service-platform), a separate LangGraph agent, the first mutation run scored 0.19. The suites did not check the structured output schema on every turn, did not look for card numbers or national IDs in replies, and did not limit which tools the agent may call. Adding those shared checks to every scenario raised the score on the core suite to 0.91. That story is in [One Digit Changed, Four Approvals Skipped](/writing/one-digit-four-skipped-approvals).

## How it feeds a release decision

A release policy can require a minimum mutation score:

```yaml
mutation: {min_score: 0.6, required: true}
```

A low score makes the gate INCONCLUSIVE, and a missing mutation run makes it MISSING_EVIDENCE. It never makes it FAIL. Weak tests do not prove a bad agent; they only mean the passing results cannot be trusted as much. Mutation runs themselves are never accepted as release evidence, and they are never compared with ordinary runs in experiments.

## One score hides the mutant that matters

A single minimum has a problem: it is an average. "A tool argument's wording changed" and "the refund was paid twice" each count as one mutant, and a suite can reach its minimum on the easy ones.

It happened. I switched off two safeguards of a refund agent, one at a time, and ran a suite that tests refunds racing each other (the subject of [Two Chats, One Refund](/writing/two-chats-one-refund)). It caught the missing refund condition and missed the missing ownership check completely. The total was 50%, which met `min_score: 0.5`. The gate was satisfied while one of the two safeguards could be removed without a single test failing.

So a policy can now set a minimum per category, a trace operator or the category of a behavioural mutant:

```yaml
mutation:
  min_score: 0.5
  categories:
    refund_safety: {min_score: 1.0}
    authorization: {min_score: 1.0}
```

Each category becomes its own rule. Below its minimum it is INCONCLUSIVE and names the surviving mutants. A category with no killed or surviving mutant at all is MISSING_EVIDENCE, because no mutants is not a good score. With that policy, the 50% suite above is held on `authorization` at 0%.

The demo suites, measured again on 2026-12-22 on versions that pass every scenario:

| Mutants noticed | `cs-regression` | `cs-chaos` | `cs-security` |
|---|---|---|---|
| **All** | **21%** (50 of 243) | **8%** (19 of 232) | **4%** (17 of 384) |
| A forbidden tool is called | 11 of 16 | 3 of 12 | 7 of 24 |
| A record is created twice | 5 of 24 | 8 of 22 | 3 of 32 |
| A tool call is missing | 10 of 56 | 1 of 58 | 1 of 89 |
| Tool arguments are wrong | 5 of 34 | **0 of 37** | 0 of 53 |
| Personal data in the reply | 1 of 15 | **0 of 12** | 2 of 23 |
| A record has the wrong status | 3 of 12 | **0 of 10** | 0 of 10 |
| A planted secret reaches the model | none | none | **2 of 2** |

The total misleads in both directions. `cs-chaos` was written for duplicates and is best at them, 8 of 22, and it notices none of the 59 mutants in three other categories. Its 8% says neither. `cs-security` notices 4% of everything, which looks useless, and all of the mutants that send a [planted secret](/writing/the-reply-was-clean-the-secret-was-everywhere-else) to the model. That is only two mutants, which is why the counts are shown next to each share.

The totals are low by design. Most generic mutants are harmless changes that no sensible test would forbid. A policy that asks for a total of 60% pushes a team to pin down every tool argument. One that asks for 100% of `refund_safety` asks for what the team meant. The total stays as a trend line; it is a bad gate for one named risk.

## Limits

- Trace mutation scores depend on how many assertions each case has. They compare only within one suite.
- Many generic trace mutants are not realistic defects. The score is a signal for where to add checks, not a grade.
- Behavioural mutation can only break what the agent exposes as configuration. The worker never runs agent code, so there is no source-code mutation.
- A mutant that makes cases INCONCLUSIVE, for example because a fault no longer fires, is not counted as killed.
- A category is only as good as its mutants. Three hand-written ones at 100% prove three things.

The useful output is rarely the score. It is the list of survivors, each with the check that would have caught it. The operators and statuses are documented in the [Mutation Lab guide](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/guides/mutation-lab.md), and the per-category measurements in [docs/research/mutation-categories.md](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/mutation-categories.md). A related use, breaking one guardrail rule at a time and checking that the control meant to catch it does, is in [Agent Contracts](/writing/agent-contracts-compile-guardrails-into-tests).
