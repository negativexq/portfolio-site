---
title: "Same Image, Different Agent"
description: "A release gate that checks the image digest misses the settings a deployment injects. The same agent image at temperature 0.2 is not the agent that was evaluated at temperature 1. A behavioral fingerprint binds a release to the settings it was tested with, and a gated deployment is held to it."
metaDescription: "Binding an AI agent release to the model settings it was evaluated with: a behavioral fingerprint over the image digest and declared settings."
slug: same-image-different-agent
datePublished: 2026-12-16
dateModified: 2026-12-16
category: Agent Reliability
tags:
  - AI Agents
  - Release Gates
  - Deployment
  - MLOps
  - Reliability
featured: false
relatedProjects:
  - agent-reliability-platform
  - agentic-customer-service-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - signed-receipts-for-agent-tool-calls
  - one-digit-four-skipped-approvals
  - chaos-testing-an-ai-agent
draft: false
seoTitle: "Behavioral Fingerprints for AI Agent Releases"
---
A release decision in [AgentReliability](/projects/agent-reliability-platform) is bound to an artifact: the image digest of the agent version. With provenance required, the evidence must also come from runs that executed against a deployment of that exact image. That closes one gap. Nobody can evaluate one build and ship another.

It does not close all of them. The image is not the whole agent.

## What the digest misses

A deployment target injects environment variables, and some of them change what the agent does. The [Agentic Customer Service Platform](/projects/agentic-customer-service-platform), connected as a real agent, reads its model, API style, temperature and structured-output mode from `LLM_*` variables. The same image at temperature 0.2 is not the agent a release evaluated at temperature 1. Before this change, nothing compared them: a gated deployment checked the digest, and promotion only asked that the digest had run healthy in the stage before.

The obvious fix, comparing the whole deployment configuration, does not work. Ports, database URLs, telemetry endpoints and resource limits differ between test and production by design. Comparing everything would block every release.

## The target declares which settings are behavior

So the deployment target says which of its settings count as behavior:

```yaml
behavior: [LLM_MODEL, LLM_API, LLM_TEMPERATURE, LLM_STRUCTURED_OUTPUT_MODE]
```

Each one must be set in the target's environment and be a literal. A secret reference is refused: a credential is not behavior, and its value is never stored. Prompts, tool schemas and policies that live in the image are already covered by its digest. The declared settings are what the digest misses.

A deployment then records a **behavioral fingerprint**: a SHA-256 over the canonical form of the artifact digest and the declared settings with their values, shown next to the values themselves. A target that declares nothing has no fingerprint and behaves as before.

:::diagram behavior-fingerprint-gate

## Evidence names the agent it evaluated

A run's provenance, the deployment it executed against, now carries the fingerprint and the settings. So does the evidence of a release decision. With provenance required, a critical policy rule, `behavior_consistent`, fails evidence whose runs executed with different fingerprints. Runs with no fingerprint are reported as missing evidence.

## A gated deployment is held to it

When the target declares behavior, a gated deployment compares the fingerprint it is about to deploy with the one in the decision's evidence:

- **Equal:** pass.
- **Different:** fail, naming the keys that differ, for example `LLM_TEMPERATURE: evaluated 1, deploying 0.2`.
- **The evidence shows none**, because its runs did not execute on a deployment that declares behavior: fail, and tell the operator to evaluate on one. A review step here would be a dead end, since approving the release does not change what its evidence shows.
- **Some runs show it and the rest do not:** fail. A run that cannot show its settings may have used any; the runs that show the deployed ones do not vouch for it.
- **A rollback** with a mismatch only warns. A rollback restores what served before, with its recorded configuration, and must not be held up in an emergency.

Promotion follows the same idea. With a fingerprint, the source deployment must have the same one, and the refusal says so when only other settings ran upstream.

The comparison is by value, not by target. A release evaluated on a test deployment can ship to production, with its different ports and URLs, as long as the declared settings are equal.

## Found while testing it

Building this on the real agent found an unrelated bug. An evaluation keeps only the spans that name its version, and the example trace collector labelled every span with one version. A run against any other deployed version saw no tool calls at all. The local Docker adapter now sets the version in the service's resource attributes, and the collector only fills it in where a span names none.

## The limit is the declaration

The fingerprint is only as good as the list of settings. An operator who leaves out a setting that matters can still ship an untested agent. Declaring behavior on a target is also a commitment: releases evaluated elsewhere no longer ship there until they are evaluated on a deployment that declares the same settings.

The point is narrow but easy to miss. Evaluating an agent means evaluating an image together with the settings it runs with. A release gate that checks only the image is checking half the agent. The decision record is in [ADR-0024](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0024-behavioral-fingerprint.md).
