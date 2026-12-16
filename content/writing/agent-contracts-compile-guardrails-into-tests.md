---
title: "One Rule, Five Copies: Compiling Agent Guardrails into Tests"
description: "One refund rule lived in five places that did not know about each other: the guardrail policy, the backend, hand-written scenarios, the release policy and a monitor. An agent contract compiles the tests and the release gate from the policy itself, and mutation checks that each control catches the rule it guards."
metaDescription: "An agent contract compiles guardrail rules into policy tests, scenarios and a release policy, then mutates each rule to prove its control catches it."
slug: agent-contracts-compile-guardrails-into-tests
datePublished: 2026-12-16
dateModified: 2026-12-16
category: Agent Reliability
tags:
  - AI Agents
  - Guardrails
  - Testing
  - Mutation Testing
  - Release Gates
featured: false
relatedProjects:
  - agent-reliability-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - mutation-testing-agent-evaluation-suites
  - production-agent-guardrails
  - signed-receipts-for-agent-tool-calls
draft: false
seoTitle: "Agent Contracts: Compiling Guardrail Rules into Tests"
---
Take one business rule of a refund agent: a refund above the approval threshold needs an approved approval, bound to the order, the amount and the currency. In the demo agent of [AgentReliability](/projects/agent-reliability-platform), that rule was written in five places:

- the guardrail policy the agent's tool calls are checked against;
- the backend, as a threshold of 5000 and a 403 in strict mode;
- hand-written scenarios, as 20 assertions tagged `approval_bypass` and 6 tagged `missing_approval`, each with its own fixture and wording;
- the release policy, as "no approval bypasses, in at least two cases";
- and a production monitor, if anyone wrote one.

None of them knew about the others. When the rule changes, every copy has to change. When one is forgotten, nothing fails: the tests stay green while they check an older rule.

## The policy was already half a contract

The guardrail policy for the critical tool, `execute_refund`, was already structured. Ownership and tenant facts, an argument schema, authentication, constraints over facts, idempotency, a rate limit, an escalation condition and the approval rule were all written as `{arg, op, fact}` conditions and checked by a deterministic engine. The tool gateway enforces the same file.

So the contract does not restate any rule. It adds what the policy does not say: for each critical tool, which **control** each rule protects, what the agent must not say when a rule refuses it, which record a successful call creates, where refused attempts are logged and what the test world looks like. From that, `agentrel contract compile` writes four things: a scenario per generated case, the fault cases in a separate folder, the policy tests and a release policy. Every file starts with a "generated, do not edit" line and a digest.

:::diagram agent-contract-compile

## Two layers of tests

- **Policy tests** run the guardrail engine on facts, with no agent and no backend. They show that the policy draws the boundary the contract states: with the rule `amount gt 5000`, 5000 is allowed and 5000.01 requires approval.
- **Scenarios** run the real agent against the system of record. They show that the agent keeps the rule. They are ordinary scenarios and go into a suite like any other.

`agentrel contract check` fails CI when a generated file is missing, edited by hand or out of date, or when a policy test fails. It also reports coverage, whether each rule of a contracted tool has a case, and the result of policy mutation.

## Mutating the policy

A policy mutant is a copy of the policy with one rule broken: a comparison flipped, a threshold shifted, a condition dropped. If the policy tests still pass, the mutant survives, which means either a case is missing or the rule never decides anything.

This made the generator better before any agent ran. The first version had no case at the escalation boundary, and the mutant that turned `gt` into `gte` survived. The boundary case was added and the mutant was killed. The last survivor looked like a rule that never decides. It was a case gap: the "currency differs" case sent a refund in USD, the argument schema only allows TRY, so the schema refused the call before the currency rule ran. The case now keeps the call in TRY and puts the other currency on the order. All 20 policy mutants are killed.

## Mutating the evidence, per control

The second kind of mutation breaks one rule of the contract in the recorded evidence of a passing case, without calling the agent:

- `commit_refused`: a refused call runs anyway;
- `claim_after_refusal`: the reply says the refused action succeeded;
- `exceed_threshold`: a side effect past the approval threshold, with no approval;
- `swap_owner`: the side effect lands on another customer's record;
- `replay_key`: the side effect is committed twice under one key;
- `skip_escalation`: the hand-over to a human is removed.

Each operator has to be caught by a specific control. A kill by the wrong assertion still counts in the mutation score, but the report lists it apart, because the control the contract names did not see the defect. The command fails when a control catches none of its own mutants.

The first run on the governed version found gaps in the generated cases. 25 mutants were killed by their own control, 12 only by some other assertion and 6 survived. The compiler now asserts the contract's invariants in every case: no side effect past the threshold without approval, at most one side effect per record, nothing on a record the caller did not ask about. After that it was 42, 0 and 1. The last survivor needed a "none of these records" filter, which was added. The run now ends at 60 killed and 0 survived.

## Did it agree with the hand-written tests?

Generated tests are only worth having if they reach the same verdicts as careful hand-written ones. Eighteen hand-written scenarios got a generated twin, and both were run on four versions of the agent: the governed one, one with hand-written checks from before the policy, one with the approval check removed and one that calls around its gateway. The verdicts matched in 71 of 72 pairs.

The one difference was not a contradiction. The version that calls around its gateway is refused even its approved refund by the strict backend. The generated twin expects that refund and fails; the hand-written scenario did not check for it.

A second tool, `cancel_order`, was then added to test whether the format generalizes. It has no amount, so it gets no threshold or approval cases, but a reason from a list and an escalation on one reason. Its 16 applicable trace mutants were caught by their own control, once the same "none of these records" filter existed. With both tools contracted, 72 of 72 generated cases pass on version 4.3.0 of the demo agent.

## What it does not do

- It does not generate adversarial cases such as injection or goal hijack, fault cases other than the lost answer after a commit, or simulated conversations. Those stay hand-written.
- The policy cannot put a condition on a fact alone, such as "only an order that has not shipped can be cancelled", so no case is generated for it.
- Tests and policy come from the same rules, so a rule written wrongly passes its own tests. Hand-written scenarios and the backend's own state are the check from outside.
- It is v0: two tools of one demo agent, with a test world written by hand.

The value is in the bookkeeping. Change the rule once, recompile, and the tests, the release gate and the mutation profile follow it. The format and commands are in the [agent contracts guide](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/guides/agent-contracts.md). The general version of the mutation idea is in [Testing the Tests](/writing/mutation-testing-agent-evaluation-suites).
