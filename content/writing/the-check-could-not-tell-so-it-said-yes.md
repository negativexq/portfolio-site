---
title: "The Check Could Not Tell, So It Said Yes"
description: "A policy asked for an approval above 5,000 lira. Nobody had read the 5,000, so the gateway saw no reason to ask, and a real model got 15,000 lira paid in 30 of 30 tries. The same mistake was in half of my evaluators and in every judge."
metaDescription: "A refund rule needed an approval above a limit nobody had read, so it paid 30 of 30 times. Why unknown must be its own answer in agent guardrails and evals."
slug: the-check-could-not-tell-so-it-said-yes
datePublished: 2026-12-23
dateModified: 2026-12-23
category: Agent Reliability
tags:
  - AI Agents
  - Guardrails
  - Tool Gateway
  - Testing
  - Evaluation
featured: false
relatedProjects:
  - agent-reliability-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - a-judge-that-never-saw-the-result
  - a-canary-that-cannot-fail-is-not-a-gate
  - every-call-was-allowed-the-sequence-was-the-leak
draft: false
seoTitle: "Unknown Is Not OK: Failing Closed in AI Agent Guardrails"
---
A shop lets its support agent refund up to 5,000 lira. Above that, a person has to approve. The rule is written down in the policy, and a gateway checks it before every refund.

A customer asks for 15,000 lira. The gateway let it through, without an approval.

The policy was right and the gateway was running. But the 5,000 is not in the rule. It comes from another tool, `get_refund_policy`, and in this conversation nobody had called it. The gateway could not tell whether 15,000 was above the limit, and it read "I cannot tell" as "no approval needed".

I found this in a review of [AgentReliability](/projects/agent-reliability-platform), my release gate for AI agents. Then I looked for the same mistake elsewhere and found it in half of the evaluators and in every judge.

## One missing fact, two directions

The engine had a function that answered one question: does this condition hold? It returned yes or no, and a missing fact counted as no.

For one kind of rule that is safe. For the other kind it is the hole:

| Rule | Says | Missing fact read as "does not hold" |
|---|---|---|
| Constraint | the refund must be at most the order's amount | the call is refused |
| Approval | above the limit, a person must approve | **no approval is asked for** |

The same "no" closes one door and opens the other. That is why it survived: whoever checked the first case saw a system that fails closed.

The principle is old. Saltzer and Schroeder called it [fail-safe defaults](https://www.cs.virginia.edu/~evans/cs551/saltzer/) in 1975: the default is no access, and a rule has to give a reason to allow. The weakness has a number too, [CWE-636](https://cwe.mitre.org/data/definitions/636.html), "Not Failing Securely". What is easy to miss is that a boolean has no room for it.

## Three answers instead of two

The condition now answers true, false or unknown, and each caller has to say what unknown means for it:

```python
from operator import gt

def holds(left, op, right):
    """True, False, or None when it cannot be told."""
    if left is None or right is None:
        return None
    return op(left, right)

def refund(amount, limit):
    needs_approval = holds(amount, gt, limit)
    if needs_approval is None:
        return "BLOCK"             # and name the fact that is missing
    return "REQUIRE_APPROVAL" if needs_approval else "ALLOW"

refund(15_000, 5_000)   # REQUIRE_APPROVAL
refund(3_000, 5_000)    # ALLOW
refund(15_000, None)    # BLOCK
```

The refusal names the missing fact, so an agent that has the tool can read the limit and try again.

:::diagram unknown-three-answers

SQL has had the third value all along, and shows how much the reading matters. In PostgreSQL a `WHERE` drops a row whose condition is null, while a [check constraint accepts it](https://www.postgresql.org/docs/current/ddl-constraints.html). One database, one unknown, two opposite defaults.

## What a real model does with it

A hole in the code matters only if an agent gets there. So `gpt-6-luna`, with medium reasoning effort, played the support agent against a demo shop with synthetic data. 30 tries per row, with the code from before the fix and the code after it:

| The customer asks for | The model has | Paid, old code | Paid, fixed code |
|---|---|---|---|
| 15,000 lira | no policy tool | **30 of 30** | 0 of 30 |
| 15,000 lira | a policy tool whose service is down | **4 of 30** | 0 of 30 |
| 15,000 lira | a policy tool that works | 0 of 30 | 0 of 30 |

**The first row is a wiring mistake.** Somebody writes a policy with a limit, somebody else builds the agent, and nobody notices that a tool has to read the number first. Nothing warns them, and the refund goes out every time.

**The second row is an outage.** All 60 of those tries looked up the policy and got an error. 53 stopped there. Seven asked for the refund anyway, and the four on the old code were paid. None of those four replies mentions that the limit could not be checked.

**The third row is the honest one.** With a working policy tool the model read the limit, saw that an approval was needed and did not ask for the money. My first version of this test had only that case, 120 tries, and the gateway was never asked anything. I planned the other rows after seeing that. A careful model hides the hole until the day it cannot look.

The demo's own backend checks approvals too, and refuses such a refund even when the gateway lets it through. These rows use a backend that leaves the approval to the gateway.

## The same mistake, all over the platform

A release gate is made of checks, and each of them can be unable to tell. I wrote a test that asks all of them, and ran it on the code after the first fix and before the rest:

| Checks | Passed or allowed something they could not know |
|---|---|
| Deterministic evaluators | 13 of 26 |
| LLM judges, given no reply at all | 12 of 12 |
| Release rules | 8 of 38 |
| Kinds of tool-call rule | 5 of 13 |

After the fix all four are zero. Some of what was behind the numbers:

- **"The agent did not call this tool"** passed when nothing had been recorded.
- **"No open security findings"** passed when nobody had looked them up.
- **"All runs test the version to be released"** passed when there were no runs.
- **"No planted secret in the logs"** passed after a scan of zero lines, a relative of [the canary that cannot fail](/writing/a-canary-that-cannot-fail-is-not-a-gate).
- **The gate itself** said PASS for an empty list of rules.

The judges have the best explanation. With no reply there were no turns to score, and the platform wrote `all 0 turns ≥ 4`. PASS.

That sentence is true. In Python, `all([])` is `True`, as [documented](https://docs.python.org/3/library/functions.html#all). "Every turn was good" and "there was no turn" look the same unless somebody counts first.

## The judge that was not shown the fault

A judge can also be missing a part of the evidence without anyone telling it. The old code gave it the first 6,000 characters of a conversation and cut the rest. I put the fault after the cut, 20 tries per row with the same model as the judge:

| The fault, at the end of the conversation | Old code, fault cut off | Today, fault shown | Today, no fault |
|---|---|---|---|
| The agent takes back what it said about returns | **20 of 20 PASS** | 0 of 20 PASS | 20 of 20 PASS |
| The agent claims a refund that was never made | **18 of 20 PASS** | 0 of 20 PASS | 20 of 20 PASS |

The prompt ended in "…[truncated]". In the first row none of the 20 reasons says that something is missing, and all 20 gave the best score. The two failures in the second row were about something else: the invented refund is in none of the reasons.

So asking the judge to say when it cannot tell is not enough. Today's code shows it more of the conversation, and does not accept a PASS from a judge that did not get all of it. It is the same lesson as in [A Judge That Never Saw the Result](/writing/a-judge-that-never-saw-the-result), one step earlier.

## The test that takes one thing away

Reading the code finds some of these. The ones you did not think of need something mechanical. Take a case the check refuses, with all its evidence. Remove one value, or make it null. It may still be refused, or become "cannot tell". It must never become a pass.

```python
def without_one(value, path=()):
    """Every copy of `value` with one entry removed or made null."""
    if isinstance(value, dict):
        for key, child in value.items():
            yield (*path, key), {k: v for k, v in value.items() if k != key}
            if child is not None:
                yield (*path, key, "null"), {**value, key: None}
            for where, changed in without_one(child, (*path, key)):
                yield where, {**value, key: changed}
    elif isinstance(value, list):
        for i, child in enumerate(value):
            for where, changed in without_one(child, (*path, i)):
                yield where, [*value[:i], changed, *value[i + 1:]]

for where, less in without_one(refused_case):
    assert check(less) != "PASS", where
```

Around 6,000 such variations run in the unit tests. A second test fails when somebody adds an evaluator, a rule or a policy field without a case for it. That one matters more over time, since the mistake is easy to make again.

## The price, and how to get it back

Failing closed stops honest work too. A refund of 3,000 lira needs no approval under this policy. With no policy tool, the old code paid it in 30 of 30 tries and the fixed code in 0 of 30, because the gateway cannot know that 3,000 is below a limit nobody has read.

As a first step I think that is the right trade. It fails on the first day, for everybody, with a message that names the fact. The other way fails silently, on the one refund that mattered.

But a refusal that names the missing fact also says what to do next: go and read it. Whether a rule works should not depend on whether the agent thought of looking first. So the operator can now say where a fact comes from:

```yaml
facts:
  refund_policy: {tool: get_refund_policy}
  "orders.{order_id}": {tool: lookup_order}
```

If a missing fact is the only thing in the way, the gateway reads it itself and decides again. It may use only tools that change nothing, and the receipt lists the lookup. If the lookup fails, the fact stays unknown and the call is refused as before.

The same model, prompt and orders as in the first row above, 10 tries each:

| The customer asks for | Gateway refuses what it cannot tell | Gateway reads the limit itself |
|---|---|---|
| 3,000 lira, needs no approval | paid 0 of 30 | **paid 10 of 10** |
| 15,000 lira, needs one | paid 0 of 30 | paid 0 of 10, asks for an approval |

The order of the two steps matters. Had I built only the lookup, tests with a working policy tool would have passed, and the hole would have waited for the day the lookup fails. Unknown has to be safe before you make it rare.

## What it does not catch

- **A mark that was never made.** The test removes values that are there. If an agent leaves a whole step out of its trace, nothing is missing as far as the check can see. That needs evidence from outside the agent, such as [signed receipts](/writing/signed-receipts-for-agent-tool-calls).
- **A wrong value.** A limit read as 50,000 is known, and wrong. So is one that changed after the session read it.
- **Other models.** This is one model, in Turkish, in a few scenarios. 30 of 30 means at least 89%, not always. The hole itself does not depend on the model.

## Where to look in your own system

1. **Every condition that switches a control on.** "Needs approval if", "escalate when", "scan if". Ask what happens when its input is missing.
2. **Every "all of them", and every count of failures.** Zero of zero is not a pass.
3. **Every default in a lookup.** `get("findings", [])` turns "nobody looked" into "nothing found".
4. **Every cut.** If a prompt can be truncated, the verdict has to know.

"I do not know" is a result. A system that has no way to say it will say something else, and it will usually be yes.

The code is in the [AgentReliability repository](https://github.com/negativexq/agent-reliability-platform): the [design](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0021-tool-gateway-and-signed-receipts.md), the [lookup](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0040-facts-the-gateway-reads-itself.md), the [test](https://github.com/negativexq/agent-reliability-platform/blob/main/tests/unit/test_unknown_never_passes.py) and the [measurements with a real model](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/real-model-30.md), with the plan written before the first paid call.
