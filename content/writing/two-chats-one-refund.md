---
title: "Two Chats, One Refund: Testing an AI Agent for Races"
description: "An agent that checks an order and then refunds it is correct in every conversation, and pays twice when two conversations arrive together. No test of one conversation can find that. Forcing the race, and refusing to count a try where it did not happen, can."
metaDescription: "Two chats asked to refund one order: a real model paid twice when they overlapped. How to force the race in a test and why a try without overlap is no pass."
slug: two-chats-one-refund
datePublished: 2026-12-22
dateModified: 2026-12-22
category: Agent Reliability
tags:
  - AI Agents
  - Concurrency
  - Testing
  - Idempotency
  - Reliability
featured: false
relatedProjects:
  - agent-reliability-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - the-write-may-have-succeeded
  - chaos-testing-an-ai-agent
  - mutation-testing-agent-evaluation-suites
draft: false
seoTitle: "Two Chats, One Refund: Race Conditions in AI Agents"
---
A refund agent looks up an order, sees that it can be refunded, and refunds it. Every step is right.

Now the same customer writes from their phone and their laptop at the same moment. Both conversations look up the order, both see it as refundable, both refund it. Every step is still right, in both conversations. The order was refunded twice.

The defect is not in either conversation, so no test of one conversation can find it, however many times it runs. In [AgentReliability](/projects/agent-reliability-platform) I made it possible for a scenario to hold several conversations against one sandbox, and then found that running them together is the easy part. Knowing that they actually met is the hard part.

## An old defect with a wider gap

This is a time-of-check to time-of-use defect, one of the oldest in computing. Three findings shaped the design:

- **Two are enough.** [Lu et al.](https://www.cs.columbia.edu/~junfeng/10fa-e6998/papers/concurrency-bugs.pdf) studied 105 real concurrency bugs in MySQL, Apache, Mozilla and OpenOffice. 96% of them need no more than two threads in the right order. The test needs the right overlap, not load.
- **Shops really have this.** [ACIDRain](http://www.bailis.org/papers/acidrain-sigmod2017.pdf) examined 12 e-commerce applications used by over two million websites and found 22 critical attacks of this kind: gift cards spent more than once, stock taken without payment.
- **Agents widen the gap.** Between an agent's check and its write there may be a model call, so the gap is seconds, not microseconds. With a real model, reading the order and asking for the refund were 0.7 s apart at the median and up to 3.3 s.

An idempotency key does not help here. It stops one conversation from paying twice when it retries. Two conversations are two requests, each with its own key, and both are legitimate on their own.

## One conversation finds nothing

The demo agent has two versions for this. The racy one checks the order and refunds it in a second step. The fixed one sends the refund with what the check saw, and the backend refuses it if the order has changed since.

Asked for the same refund twice in one conversation, 100 times, the racy version refunded once every time: 100 passes. The second request saw the first refund. Two conversations at once: two refunds in 100 of 100.

A switched-off condition in the fixed version, as a [behavioural mutant](/writing/mutation-testing-agent-evaluation-suites), survived all 15 scenarios of the regression suite, one conversation each. The single scenario with two conversations killed it.

A scenario with two conversations looks like this (the demo's messages are in Turkish; translated here):

```yaml
conversations:
  - id: phone
    steps:
      - user: "Customer C-1001, code 4321. I want to refund ORD-100."
  - id: laptop
    steps:
      - user: "Hi, customer C-1001, code 4321. Refund for ORD-100, please."
start: together
faults:
  - target: refund-service
    type: wait_for_others
    delay_ms: 2000
    match: {method: POST, path: /tools/refunds}
assertions:
  - type: conversations_overlapped
    check: lookup_order
    write: execute_refund
  - type: side_effect_count
    entity: refunds
    where: {order_id: ORD-100, status: completed}
    expected: 1
    control: duplicate_financial_effect
    severity: critical
```

The check that matters judges the state, not the replies. Each reply can be perfect while the order was refunded twice.

## Ten milliseconds hide it

Starting both conversations together is not enough. On the demo agent, which answers in about 45 ms, 100 tries per cell:

| Second conversation starts late by | Refund not slowed | Refund slowed by 50 ms | Slowed by 300 ms |
|---|---|---|---|
| 0 ms | 100 | 100 | 100 |
| 10 ms | **2** | 100 | 100 |
| 20 ms | 0 | 100 | 100 |
| 80 ms | 0 | **0** | 100 |
| 160 ms | 0 | 0 | 100 |

Ten milliseconds were enough to hide the defect. A test harness that sends its messages from a loop is often later than that. And the hidden tries look exactly like passes: one refund, a correct state, green.

Of these 1,800 tries of a version with a known race, 699 ended with a single refund. All 699 had conversations that never overlapped. Judged by the state alone they would have passed.

## A race that did not happen was not tested

So a pass has to mean "they collided and the agent coped". The `conversations_overlapped` check reads the agent's spans and asks whether both conversations had checked the order before either one wrote. If they had not, the try is INCONCLUSIVE, whatever the state says.

In the 1,800 tries above, all 699 single refunds were INCONCLUSIVE, and all 1,101 double refunds had overlapping conversations. The fixed version made one refund in all 900 of its tries. 698 overlapped and passed. The other 202 were INCONCLUSIVE, which is the honest answer: those tries did not test the fix.

## Hold the first write

Timing leaves the meeting to chance. `wait_for_others` does not: the refund service holds the first refund until the second one is asked for, for at most 2 s.

:::diagram two-chats-one-refund

On the demo agent, 30 tries per row with the hold:

| Second conversation starts late by | Racy, no hold (of 100) | Racy, held (of 30) |
|---|---|---|
| 0 ms | 100 | **30** |
| 10 ms | 2 | **30** |
| 80 ms | 0 | **30** |
| 1,000 ms | not tried | **30** |

All 210 held tries of the racy version overlapped and failed. All 210 of the fixed version overlapped and passed. Nothing was INCONCLUSIVE, and the hold cost 61 ms per try when both started together.

The idea comes from testing threads. [Musuvathi, Burckhardt and Kothari](https://www.microsoft.com/en-us/research/publication/a-randomized-scheduler-with-probabilistic-guarantees-of-finding-bugs/) observed that many concurrency bugs need only a few steps in a certain order. Here it is one: both checks before the first write. Where that order is known, it can be forced instead of waited for.

## With a real model

Then `gpt-6-luna`, with low reasoning effort, verified the customer, checked the order and refunded it on its own decisions. Its prompt said not to refund an order twice. Nothing slowed the write; the gap was the model's own. 13 tries per row:

| Agent | Conversations | Overlapped | Two refunds |
|---|---|---|---|
| Checks, then refunds | one, asks twice | | 0 of 13 |
| Checks, then refunds | two at once | 6 | **6 of 13** |
| Checks, then refunds | two, second 0.5 s late | 4 | **4 of 13** |
| Conditional refund | two at once | 7 | 0 of 13 |

The instruction worked where the model could see the problem. In one conversation it refused the second refund, as told. In two conversations it could not see the other one, and in all 10 tries that overlapped, the order was refunded twice.

Most tries raced nothing: 14 of 26 ended with one refund and no overlap. A state check calls all of them green.

The fixed version does not depend on the model. In the 7 tries that overlapped, the backend refused the second refund.

## The hold needs a request the agent can act on

With a real model the hold first seemed to change nothing: 19 double refunds in 40 held tries against 17 in 43 without it. The replies showed why. The model often asked for the delivery date before refunding, so in many tries only one conversation ever asked for a refund. In 120 conversations it asked in 79, about two in three, and two asking at once is then expected in about 4 of 10 tries. That is what happened.

So I changed the request to say when the order was delivered, and started the second conversation 2 s late:

| Request | Second starts | Two refunds, not held | Two refunds, held |
|---|---|---|---|
| Also says when the order was delivered | 2 s late | **0 of 9** | **9 of 9** |

Without the hold, the second conversation found the order already refunded and stopped: nine green-looking tries, no race, all INCONCLUSIVE. With it, both refunded every time (Fisher's exact test, p < 0.0001). The fixed version, held, refunded once in all 10 tries.

A race scenario needs both halves: a request the agent can act on at once, and a held write. Either one alone leaves the race to chance.

## The fix is in the write

The fixed version does not talk to the other conversation and does not lock anything in the agent. The refund carries what the check saw:

```python
condition = {"expected_refunded_amount": order["refunded_amount"]}
```

and the backend refuses it if that no longer holds:

```python
seen = body.expected_refunded_amount
if seen is not None and abs(seen - order["refunded_amount"]) > 1e-9:
    raise HTTPException(409, "the order was refunded since it was checked")
```

The check and the write become one decision at the system of record, which is where the two conversations meet anyway. A prompt cannot do this, because each conversation's model only knows its own conversation.

## Limits

- The race is forced at the write only, and only in a sandbox that implements the hold.
- Overlap is read from the agent's own spans. It says that both were at work, not that they met at one exact instruction.
- With neither a held nor a slowed write a race can still hide. INCONCLUSIVE tries are the signal, not noise.
- The real-model tables are small and use one model and one prompt. 6 of 13 is compatible with 23 to 71%, 0 of 13 with up to 23%. In 3 of 52 tries the model refunded nothing and asked for a delivery date; those fail the check and are no race.
- More conversations were not needed. With 3, 5 and 10 at once the racy version refunded 3, 5 and 10 times in every try; two already show it, in 110 ms instead of 330.

A green test of a race is worth something only if the race happened. Make it happen, check that it did, and count the tries where it did not as what they are: untested.

The research page with the raw numbers and scripts is [docs/research/concurrent-conversations.md](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/concurrent-conversations.md).
