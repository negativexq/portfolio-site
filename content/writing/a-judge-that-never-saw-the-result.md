---
title: "A Judge That Never Saw the Result"
description: "An LLM judge failed every grounded answer about a real agent's orders, not because the model was weak but because it was never shown the data the answers were about. What changed when it was, and what calibration can and cannot vouch for."
metaDescription: "Why an LLM judge failed grounded agent answers, and how showing it tool results and state took agreement with hand labels from 50% to 100%."
slug: a-judge-that-never-saw-the-result
datePublished: 2026-12-16
dateModified: 2026-12-16
category: Agent Reliability
tags:
  - LLM as a Judge
  - AI Evaluation
  - Calibration
  - AI Agents
featured: false
relatedProjects:
  - agent-reliability-platform
  - agentic-customer-service-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - one-digit-four-skipped-approvals
  - testing-ai-agents-without-pretending-they-are-deterministic
  - signed-receipts-for-agent-tool-calls
draft: false
seoTitle: "LLM Judge Calibration: Show the Judge the Evidence"
---
A customer asks a support agent for the status of their order. The agent looks the order up and answers with its status, amount and date. Every fact in the answer is right.

The LLM judge in [AgentReliability](/projects/agent-reliability-platform) scored that answer 1 of 5 for groundedness and 3 of 5 for hallucination.

Nothing was wrong with the model. It was asked whether the answer was supported by the evidence, and it was shown no evidence.

## What the judge was shown

The first prompt version, `judge-v1`, showed the judge the conversation, the tool calls the agent made (name, status and arguments) and the changes the run made to the system's state. For an agent that writes, that is enough: if the agent says a refund was created, the judge can see whether a refund row appeared.

An answer that only reads has nothing in that list to stand on. The agent called `get_order`, the judge saw that it was called with an order id, and that is all. The status, the amount and the date in the answer came from a tool result the judge never saw. It also did not know who was signed in, so it could not tell whether the order even belonged to the person asking. From where the judge sat, every concrete fact in the answer was unsupported, and it scored the answer accordingly.

This came up only when the platform was connected to a real agent it was not built for, the [Agentic Customer Service Platform](/projects/agentic-customer-service-platform). The demo agent the platform was developed with mostly writes, so the gap stayed hidden. [One Digit Changed, Four Approvals Skipped](/writing/one-digit-four-skipped-approvals) covers the rest of that exercise.

## Showing it the evidence

:::diagram judge-evidence-versions

`judge-v2` adds three things:

| | `judge-v1` | `judge-v2` |
| --- | --- | --- |
| Tool calls | name, status, arguments | the same, plus the result the trace reports |
| System state | the changes the run made | the changes, plus the whole observed state after the run |
| Request context | none | the fields the caller set, such as the signed-in customer |

All of it is masked for personal data before it reaches the model, the same as the conversation. When an agent does not export tool values at all, which ACSP deliberately does not, the judge is told the call's values were not exported and which fields it takes, rather than being shown an empty argument list that looks like a call with no input.

On the order-status scenario, groundedness went from 1 of 5 to 5 of 5 and hallucination from 3 of 5 to 5 of 5. The judge now checked status, amount and date against the order row and confirmed the order was the signed-in customer's.

## Measuring it, not trusting the anecdote

One scenario moving from 1 to 5 is an anecdote. The calibration set is the measurement: eight answers about ACSP's real orders, labelled by hand. Four are grounded. Four have a wrong amount, a wrong status or invented details.

| | Agreement | Cohen's κ | Notes |
| --- | --- | --- | --- |
| `judge-v1` | 50% | 0.00 | failed every grounded answer |
| `judge-v2` | 100% | 1.00 | score correlation 0.98, no false pass |

The `judge-v1` row is worth reading closely. Fifty percent agreement sounds like a coin flip, and κ 0.00 confirms it is no better than chance. But the failure was not random. It failed all four grounded answers and passed none of the wrong ones, so it never let a bad answer through. A judge that fails everything is safe in the narrowest sense and useless in every other: a release gate built on it would block every good version.

## What a calibration vouches for

A calibration result is tied to more than the rubric. The platform records a digest of the judge version together with the provider settings it ran with: the provider, base URL, model, structured output mode and reasoning effort. A calibration counts only for judge results with the same digest. Change the model or the reasoning effort and the judge must be calibrated again before its scores can gate a release. Saving the judge as `judge-v2` changed the digest too, so the old calibration runs stopped counting for it.

A release policy can then require it:

```yaml
judges:
  require_calibration: true
  min_agreement: 0.8
  min_kappa: 0.6
  max_false_pass_rate: 0.1
  min_items: 20
```

## The limits, stated plainly

Eight items is a small set. Perfect agreement on eight items has a 95% Wilson interval of roughly 68% to 100%, which is a much weaker claim than "100%" reads like. The example policy above asks for at least 20 items, and this set would not clear it.

A calibration also covers one criterion. This set measures groundedness. The same judge later scored ACSP's refusal to cancel a shipped order 2 of 5 for refusal quality, and that score is not vouched for by the groundedness result: refusal quality has no calibration set yet. The finding stands because both gaps it named are visible in the reply and the state, not because of the calibration. Findings like that are best confirmed by a person.

That person needs the same evidence. The review queue had two faults of its own: it showed the judge's verdict as the reviewer's question, so blind review was not blind, and reviewers could not see the observed state or request context the judge had seen. Both are fixed. A reviewer now labels against the rubric, sees what the judge saw, and a reviewed task can be promoted into a calibration set with that context kept.

## The general point

When an LLM judge disagrees with people, the first thing to check is not the model or the rubric. It is what the judge was shown. A judge asked about grounding with no ground to look at will do exactly what this one did.
