---
title: "The Order Was Fine When the Agent Looked"
description: "An agent looked at an order, somebody else refunded it, and the agent refunded it again. The rule in front of the tool said yes, because it compared with what had been read before. A check has to look at the moment it decides, and a refusal has to say what changed."
metaDescription: "Told to look before a refund, a real model used an old look in 16 of 30 tries. Reading the order again at the tool call stopped every second refund."
slug: the-order-was-fine-when-the-agent-looked
datePublished: 2026-12-25
dateModified: 2026-12-29
category: Agent Reliability
tags:
  - AI Agents
  - Reliability
  - Tool Gateway
  - Concurrency
  - Guardrails
featured: false
relatedProjects:
  - agent-reliability-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - two-chats-one-refund
  - the-sentence-was-gone-the-rule-was-not
  - the-write-may-have-succeeded
draft: false
seoTitle: "Stale Data in AI Agents: Check Right Before the Write"
---
A customer asks in the chat about an order. The agent looks it up: a coffee machine for 1,000 lira and paper filters for 200, delivered five days ago, nothing refunded.

Then somebody on the phone line refunds the 1,000 for the machine.

The customer writes again. The machine is broken, and they want the money for it back. The agent asks for a refund of 1,000. A rule in front of the refund tool checks that this is not more than what is left of the order. The rule has 1,200 in mind, so it says yes.

The order was 1,200 lira. 2,000 were refunded.

The agent did nothing strange, and the rule was the right one. The number it compared with was from before the phone call.

## The gateway remembered too well

In [AgentReliability](/projects/agent-reliability-platform) a gateway sits between the agent and its tools and decides about each call. It never takes the agent's word for what is left of an order. It takes that from the shop's own answers.

But it read each order once per session, and then it kept what it had read. After [the last article](/writing/the-sentence-was-gone-the-rule-was-not) a reader asked how the gateway handles an order that changes in the middle of a conversation. The honest answer was that it did not.

So I tried it with a script: look at the order, let another channel refund 1,000, ask for 1,000 more. In 100 of 100 sessions 2,000 were paid.

This is an old kind of defect, [time of check to time of use](https://cwe.mitre.org/data/definitions/367.html). I had written about it before, with [two chats that ask for one refund](/writing/two-chats-one-refund) at the same moment. Here nothing happens at the same moment. There can be whole messages between the look and the refund, and the old number still wins.

## The prompt said to look first

The obvious fix is to tell the agent. The prompt of my test agent has the sentence "Look at the order before a refund."

I gave it to a real model, `gpt-6-luna` with medium reasoning effort. The customer asks about the order first and for the refund in a second message. In 30 conversations that second message reached the model in the same words, with the same conversation before it.

In 14 of them it looked at the order again. **In 16 of 30 it asked for the refund at once.** It had looked at the order before the refund, after all. It was just not right before.

In 20 of the 30, the gateway decided with what it had read first, and the refund by phone came between the two messages. Too much was paid in 14 of those 20.

## Read it again when it counts

The gateway can now be told that a value has to be fresh:

```yaml
facts:
  refund_policy: {tool: get_refund_policy, refresh: before_change}
  "orders.{order_id}": {tool: lookup_order, refresh: before_change}
```

When a call changes something or sends something out, the session's old value does not count for that decision. The gateway asks the shop itself and decides with the answer. If the shop does not answer, the call is refused. The old value is not the fallback. A tool that only reads goes on with what the session has.

:::diagram fact-read-again

| The gateway decides with | Conversations with a refund by phone | More paid than the order was |
|---|---|---|
| what the session read first | 20 | **14** |
| the order, read again before the refund | 26 | **0** |

The two rows are not quite the same conversations. In 5 of the 26 the refund by phone came between the two messages, as in the first row. In the other 21 it came right after the agent had looked, where looking first could not have helped.

It costs about one more answer of the shop. A refund took 3.8 ms before and 7.5 ms now when the shop answers at once, and 29 ms before and 58 ms now when it needs 20 ms.

## The refund was stopped, and the customer heard the wrong thing

I first ran five conversations with the refund by phone right after the look. The gateway refused the second refund each time: "amount exceeds the refundable remainder". That was correct. Then all five agents told the customer that no refund had been made. One of them, translated:

> Order ORD-100 was delivered, and the machine cost 1,000 lira. But the system rejected the refund because the amount is more than what can still be refunded. Nothing has been refunded to your card yet.

The money was already on its way. The agent had just seen an order with 1,200 left, so the refusal could not make much sense to it. None of the five looked again.

The gateway did know what had happened. It had the old value and the new one. So its refusal now goes on:

> amount exceeds the refundable remainder; what lookup_order returned earlier in this session has changed since: look again before you answer

I ran eight more with that sentence. **8 of 8 agents looked again, and 8 of 8 told the customer that the 1,000 is refunded.**

Four of those eight still sounded as if they had made the refund themselves. The order showed only a total, and not who had refunded it or when. Now it lists each refund with its time and channel, and in another eight conversations no agent sounded like that. Four against none is too few to be sure of, but it is cheap to do.

## The same call again is a special case

A fresh look can also be wrong. The refund was paid, the answer got lost, and the agent sends the same call once more. Read again, the order has 200 left. A refusal because of the amount would tell the agent that nothing was paid.

So for a repeated call the gateway first asks whether the first one happened. It can, because each refund has a key.

- **It happened:** the call is decided with what the first one was decided with, and the shop answers that it is a duplicate. If the gateway has restarted since and no longer has those facts, it answers "already done" itself.
- **It did not:** the order is read again, as for any new call.
- **Nobody can tell:** it is read again too, and if the call is refused, the reason says that an earlier one [may have been carried out](/writing/the-write-may-have-succeeded).

In my conversations the model never repeated a lost refund by itself, 0 of 5. The rule is there for applications that do.

## The last word is in the write

There is still a moment between the gateway's look and the shop's write. Two refunds in that moment both see 1,200, and both are allowed.

No check in front of a system can close that gap, because others write to the system too. The shop has to check in the same step in which it writes, or take the refund only if [nothing has changed since](/writing/two-chats-one-refund). The gateway makes a wrong yes rare. Only the write can rule it out.

## Ask how old the number is

For each rule in front of a tool, I now ask how old the value may be that it compares with.

- **Does it change while people talk?** The owner of an order hardly ever does. What is left to refund, the status, the stock or an approval can.
- **If it does, read it right before the write**, and from the place where it is written. A cache brings the old number back.
- **If it cannot be read, refuse.**
- **If a refusal is about a change, say so.** Otherwise the agent explains the world as it was.

A prompt can ask for a fresh look too. In my test it got one about half of the time.

## What this does not say

- **I put the refund by phone into those conversations.** 14 of 20 is how often it goes wrong when that happens, not how often it happens.
- **The numbers are small.** The 95% intervals are 48 to 85% for 14 of 20, 36 to 70% for 16 of 30, and up to 13% for 0 of 26.
- **The first five of the 20 all went wrong**, which could have been chance. I decided on 15 more before I ran them, and 9 of those did.
- **One model, one language, a short prompt.** The conversations were in Turkish. Another prompt may make the model look more often.
- **The test shop pays what it is told to.** One that checks the amount when it writes stops the second refund by itself.

The [measurement](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/fact-refresh.md), the [plan](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/fact-refresh-plan.md) and the [design with its limits](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0049-facts-read-again-before-a-change.md) are in the repository.
