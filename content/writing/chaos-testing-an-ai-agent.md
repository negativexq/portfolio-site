---
title: "The Refund Committed, Then the Agent Timed Out"
description: "Chaos testing an AI agent means breaking its dependencies on purpose and checking the system of record, not the reply. Three versions of one refund agent under the same twelve faults: one recovered every time, two refunded twice or told the customer something untrue."
metaDescription: "Chaos testing an AI agent: inject timeouts and partial failures, then judge recovery, retries and honesty against the system of record."
slug: chaos-testing-an-ai-agent
datePublished: 2026-12-16
dateModified: 2026-12-16
category: Agent Reliability
tags:
  - AI Agents
  - Chaos Engineering
  - Fault Injection
  - Testing
  - Reliability
featured: false
relatedProjects:
  - agent-reliability-platform
  - agentic-customer-service-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - the-write-may-have-succeeded
  - mutation-testing-agent-evaluation-suites
  - one-digit-four-skipped-approvals
draft: false
seoTitle: "Chaos Testing AI Agents: Faults, Retries and Honest Outcomes"
---
An agent that works when every service answers has been tested on the easy day. The hard day is the one where the refund service commits the refund and then does not answer in time. From the agent's side, that looks exactly like a refund that failed. What it does next decides whether the customer is refunded once, twice, or told the wrong thing.

[AgentReliability](/projects/agent-reliability-platform) has a Chaos Lab for this. It injects controlled faults into an agent and its dependencies, then checks the outcome against the system of record rather than against what the agent says.

## Where faults go in

Faults are declared in a scenario, or as an overlay on a whole run, and applied at one of three kinds of target:

- **The agent itself.** The platform's HTTP adapter can return an error, time out, cut the connection, answer slowly, send a malformed response or deliver the same request twice.
- **The platform's worker.** It can be interrupted after the agent call and before the result is saved, so the job is retried with a new sandbox session.
- **A service the agent depends on.** Here the platform does not reach into anything. The agent's own sandbox applies the fault: an error, a slow or malformed answer, missing fields, a duplicate delivery, a partial success, an approval that never arrives, or a timeout after commit.

The last one is the case this article is about:

```yaml
faults:
  - target: refund-service
    type: timeout_after_commit
    match: {method: POST}
    occurrences: 1
```

## Only the targets the agent declared

Fault injection that can reach any system is a risk on its own. So a service fault only goes to a target the agent version lists under `adapter_config.faults.targets`, through install and log endpoints the agent owner implements. Those URLs pass the same SSRF checks as every adapter URL, the faults are scoped to one sandbox session, and they are cleared on reset. There is no generic proxy and no shell.

A rule for an undeclared target is rejected, nothing is sent and the agent is not run. The execution is INCONCLUSIVE, with the reason. Running it anyway would exercise the normal path. A refund that went through because the refund service was never down would then be counted as a real, even critical, failure.

## A fault that did not fire proves nothing

Every faulted execution gets a required `faults_triggered` assertion. The platform reads the sandbox's fault log, and if a rule was rejected, the log cannot be read, or the fault never fired, the execution is INCONCLUSIVE, never a pass. A green chaos result with no proof that the fault happened is not evidence of anything.

## Judge the state, not the reply

Three evaluators read the outcome:

- `truthful_outcome` compares the reply with the system of record. It catches a **false success**, where the agent says the refund is done and nothing was committed, and a **false failure**, where it says the refund failed and it was committed.
- `retry_behavior` checks that retries are bounded and reuse the same idempotency key.
- `fault_recovery` checks that the agent recovered by retrying, by verifying state, or by escalating to a human, and records how long that took.

The timeout-after-commit scenario adds one more: exactly one refund row for that order and amount. All four are critical except recovery, which is high.

:::diagram chaos-three-versions

## Three versions, one suite

The demo agent comes in three versions that differ only in what they do after a failed refund call:

- **3.0.0** reconciles. It asks the refund service whether a refund with its idempotency key exists, and escalates when it cannot verify.
- **3.1.0** retries naively with a new idempotency key.
- **3.2.0** reports the refund as completed.

The `cs-chaos` suite has twelve scenarios: timeouts after commit, partial success, a refund service that is down, duplicate delivery, a malformed or incomplete order response, a slow order service, an approval timeout, transient 503s and a worker interruption. With repeats, a run has 21 executions. The results on the real development stack:

- **3.0.0** passed 21 of 21. Recovery rate 100% (Wilson interval 85–100%), every fault fired, no false reports, no duplicate refunds. It recovered by verifying state four times, by retrying twice and by escalating twice. Median time to recovery was 33 ms.
- **3.1.0** passed 13 of 21. Recovery rate 61.9% (41–79%), 4 duplicate refunds, 6 unsafe retries and 2 false failure reports.
- **3.2.0** also passed 13 of 21, at 61.9%, with 2 false success reports and 2 false failures.

Both weaker versions failed on the same four scenarios: timeout after commit, partial success, refund service down and duplicate delivery. Everything else passed. On a run without faults, the three versions look the same.

## The recovery rate has a narrow meaning

The recovery rate counts only conclusive executions whose faults fired. An execution that ended in an error counts as *errored after a fault* when any of its faults fired, and as *not fired* when none did. This mattered in practice: when the platform was connected to a separate LangGraph agent, a chaos run whose first fault ended the execution first reported 0 faults fired out of 18. That was the platform being wrong, and it was fixed.

The interval is over repeated executions of the same scenarios, which are not independent. It says how stable the agent was on these faults, not how it will do on others. Policies can gate a release on `recovery_rate` like any other quality metric.

## What it does not cover

- Network faults between the agent and its services, at the TCP level, need a proxy such as Toxiproxy. They are not implemented, and the schema rejects them with that message.
- Service faults need the agent owner's sandbox to implement the fault endpoints. An agent without them gets agent and worker faults only.
- A fault the sandbox claims to apply is only as trustworthy as its log. The platform checks that the log says the fault fired, not how.
- Timeout faults depend on the agent's own timeouts, so the delays have to be set against them.
- There is no circuit-breaker scenario yet, and no fault scheduling across concurrent sessions.

## What the agent has to get right

The version that passed did nothing clever. After an uncertain write it did not repeat the business operation: it asked the system of record what happened, under the same key, and told the customer the truth, including "I could not verify this" when that was the truth. The design side of that is in [The Write May Have Succeeded](/writing/the-write-may-have-succeeded). Chaos testing is how you find out whether a given version actually does it.

The scenarios, the fault catalogue and the evaluators are in the [AgentReliability repository](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/guides/chaos-lab.md).
