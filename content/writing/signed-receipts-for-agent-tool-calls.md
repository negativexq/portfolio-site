---
title: "Do Not Take the Agent's Word for Its Tool Calls"
description: "An agent's own trace is self-reported: a buggy or compromised agent can leave a call out or claim an approval it never had. How a tool gateway that signs a receipt for every call, matched against the trace, turns the agent's account into evidence, and what that costs."
metaDescription: "A gateway signs every AI agent tool call with Ed25519 and matches the receipts to the agent's own spans. Design, failure modes and measured cost."
slug: signed-receipts-for-agent-tool-calls
datePublished: 2026-12-16
dateModified: 2026-12-24
category: Agent Reliability
tags:
  - AI Agents
  - Security
  - OpenTelemetry
  - Audit
  - Performance Engineering
featured: false
relatedProjects:
  - agent-reliability-platform
relatedLearning:
  - ai-platform-observability
  - distributed-systems-reliability
relatedWriting:
  - one-digit-four-skipped-approvals
  - the-write-may-have-succeeded
  - production-agent-guardrails
draft: false
seoTitle: "Signed Receipts for AI Agent Tool Calls"
---
Most checks on what an AI agent did read the agent's own trace. The agent emits a span for each tool call, and the evaluator reads the spans: was the refund tool called, was the deletion tool not called, did an approval come first.

Every one of those answers rests on the agent's word. A buggy or compromised agent can leave a call out of its trace, change its arguments or report an approval it never had. A check that a tool was not called, read from spans, proves only that the agent did not report calling it.

[AgentReliability](/projects/agent-reliability-platform) labels that evidence for what it is, `self_reported`, and keeps it apart from evidence the agent cannot write itself.

## Three levels of evidence

| Trust | Where it comes from |
| --- | --- |
| `self_reported` | the agent's own spans and events |
| `authenticated` | signed receipts from a gateway the agent's calls pass through, matched to its spans |
| `verified` | the system of record itself: a state snapshot, or a result the tool backend signed |

A release policy can require a level for critical controls, such as `min_critical_trust: authenticated`. Without the middle level there were only two options: trust the agent, or require every backend to keep its own audit trail, which most real backends do not.

## A gateway that signs

`agentrel-gateway` is a separate service in the operator's network, between the agent and its tool backends. The agent calls the gateway instead of the backend. For each call the gateway:

1. **Decides.** It authenticates the agent with a credential issued per agent version, so the identity in a receipt comes from the gateway and not from the agent. It applies the guardrail policy and refuses calls the policy does not allow.
2. **Calls in its own name.** It calls the backend with its own credentials. A route marked `enforced` has a backend that refuses calls without the gateway's token, so the agent cannot simply go around it.
3. **Signs.** It writes a receipt for the call, allowed or refused: the tool, a digest of the arguments, the decision and the result. The receipt is JSON in a DSSE envelope signed with Ed25519, over the payload's bytes as sent, so nobody has to re-serialise the JSON to check it.
4. **Chains.** Each receipt carries a sequence number and links to the one before it, with signed checkpoints, so a receipt removed from the middle shows up as a gap.

## Matching receipts to the trace

:::diagram tool-receipt-match

A receipt on its own says what went through the gateway. The useful part is comparing that with what the agent says it did. After an execution, the platform pairs each receipt with a tool span by the call id, and each pair must agree on the tool, the argument digest and the decision. The result is one more check, `trace_receipt_match`:

| Status | When |
| --- | --- |
| `PASS` | every span has a receipt and every receipt a span, all agreeing |
| `FAIL` | a receipt with no span (the agent left a call out of its trace), a pair that disagrees on tool, arguments or decision, or a span with no receipt (a call around the gateway, or a made-up span) |
| `INCONCLUSIVE` | the closing receipt did not arrive in time, or the chain is not verified through the trace's receipts |

When the match passes, checks like "this tool was called" and "this tool was never called" rise to `authenticated`. When it fails, every check falls back to the agent's word.

In the demo, version 4.3.0 calls its tools through the gateway and passes 42 of 42 executions with 250 receipts in a verified chain. Version 4.2.0, planted to call around the gateway, is caught with 22 critical failures.

## When nobody knows if the call happened

A gateway sits in exactly the place where the [unknown write outcome](/writing/the-write-may-have-succeeded) problem lives. The backend may have committed a refund, and the answer may never reach the gateway because of a timeout, a dropped connection or a crash.

The gateway does not guess. It signs the call as of unknown outcome. Before it sends a call it writes an intent to disk, so a call cut short by a crash is signed the same way after restart. For a route that says how, it then asks the system of record, for example by looking up the refund by its idempotency key, and signs a reconcile receipt: the call took effect or it did not. "Did not" is signed only after a settling period, so a backend still working on the request is not caught halfway. A call nothing can decide opens a finding for a person to check.

## What it costs

Measured in process against a stub backend, on the same machine, on Linux in Docker Desktop and on macOS. Docker's virtual disk is not a production disk, so the Linux numbers are an order of magnitude, not a promise.

Signing is not the cost. About 0.05 ms per receipt, half of it Ed25519 and half validation and canonical JSON. A whole call with fsync off takes 0.4 ms on Linux.

The disk is the cost. The first measurement found every fsync running synchronously inside the async handlers, four per allowed call, so concurrent calls queued behind each other's flushes. Grouping the spool's flushes (one fsync, in a thread, covers every receipt written before it started) and moving the intent write to a thread changed the picture under load:

| Linux, 20 ms backend | Before | After |
| --- | --- | --- |
| 16 concurrent calls | 535 calls/s, p50 30 ms | 605 calls/s, p50 26 ms |
| 64 concurrent calls | 552 calls/s, p50 115 ms | 1,863 calls/s, p50 33 ms |

At 64 concurrent calls one flush covers about 30 receipts, and an allowed call with fsync is within about 20% of one without. The intent, flushed per call before the call goes out, is now the larger share.

One finding from the measurement is worth knowing on its own: on macOS, `os.fsync` does not flush the drive's cache, so plain fsync numbers there are about the same as fsync off. The gateway's spool on macOS is not power-loss safe. Production gateways belong on Linux.

## What receipts do not prove

- **Order and trajectory stay self-reported.** Receipts raise checks about whether and how often a tool was called. Checks that also read the agent's own events, such as the order of calls, do not change.
- `enforced` **and key custody are declarations.** The platform shows whether a backend refuses calls without the gateway's token, and where the signing key is kept, as the operator states them. It cannot check either. The key no longer has to be a file next to the gateway: an Ed25519 key can stay in Vault or OpenBao, which signs without giving it out. So far that has been tested against a stand-in for the vault, not a real one.
- **The gateway is in the operator's trust boundary.** The strongest receipt is signed by the service that received the call. A backend that signs its own results raises the calls it signed to `verified`; without that, a receipt proves what the gateway saw, not what the backend did.
- **A limit holds only as far as the counting is shared.** When this article was first published, the rule was one gateway process per agent. Two that count for themselves gave a second refund in 60 of 60 sessions under a policy that allows one, with the demo backend's own checks switched off. With a [shared folder and a lock per session](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0041-several-gateways-one-session.md) it was 0 of 60. Two running copies that do not share a folder now open a finding. Two gateways that nobody registered as copies are compared only after a session went through both. A session should still stay at one gateway, because a trace whose calls are in two chains is `INCONCLUSIVE`.

None of this makes the agent's trace useless. It makes it one source among several, labelled for what it is. When a check matters enough to block a release, it should rest on evidence the agent could not have written itself.

The same reasoning now covers the model's side. A model proxy in front of the provider looks for planted secrets in what the model was really sent, so a trace that leaves prompts out or removes secrets no longer decides that check on its own. With a real model, the trace alone passed 20 of 20 leaking conversations and the proxy failed all 20. Unlike a receipt, its record is not signed. The details are in [The Reply Was Clean. The Secret Was Everywhere Else.](/writing/the-reply-was-clean-the-secret-was-everywhere-else#what-the-model-was-really-sent)
