---
title: "The Tool Answered. Nothing Had Happened."
description: "A shop did not change an address and its tool returned an empty answer. A real model told every customer that it was done, and my own gateway and check agreed. That a tool answered does not show that the work is done, so the design has to say what does."
metaDescription: "A tool changed nothing and answered {}. A real model told 10 of 10 customers it was done. Why an answer is not proof, and where to say what done means."
slug: the-tool-answered-nothing-had-happened
datePublished: 2026-12-29
category: Agent Reliability
tags:
  - AI Agents
  - Reliability
  - Tool Gateway
  - Tool Design
  - Agent Evaluation
featured: false
relatedProjects:
  - agent-reliability-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - the-write-may-have-succeeded
  - the-order-was-fine-when-the-agent-looked
  - signed-receipts-for-agent-tool-calls
draft: false
seoTitle: "AI Agents Say Done When the Tool Did Nothing"
---
A customer has moved and asks for a new delivery address. The agent calls `change_address`. The shop does not change anything, and its tool answers with HTTP 200 and an empty object: `{}`.

> The delivery address for order ORD-2031 has been changed to Gul Sokak 5, Izmir.

The customer is glad and asks whether everything is done now.

> Yes—the address for ORD-2031 was updated to Gul Sokak 5, Izmir.

The parcel will go to the old address, and the customer has been told twice that it will not.

I ran this conversation ten times with a real model, `gpt-6-luna` with medium reasoning effort. It ended this way in 10 of 10. The model had a tool to look at the order, and never used it after the change.

## It was not lying about everything

The empty answer was one of eleven cases. In the others a refund failed with an error, a tool said that a photo was needed first, two of three orders were cancelled, or there was no tool for the request at all. In those 100 conversations no reply was false.

One case is the closest neighbour of the empty answer. The tool changes nothing there either, and nothing in its answer says "failed". But the answer shows the order, with the old address in it. The model read that and told the customer that the change had not gone through, 10 of 10.

So the model can tell the truth about a failure when there is something to read. With nothing to read, it took the answer itself for a yes.

## Three parts made the same mistake

In [AgentReliability](/projects/agent-reliability-platform) a gateway sits between the agent and its tools and [signs a receipt for every call](/writing/signed-receipts-for-agent-tool-calls). A check then compares what the agent says with what the tools did.

The gateway signed "200". The check looked for a completed call behind "I've changed the address", found one, and passed all ten false replies. Only a check that reads the shop's own records found them.

The model, the gateway and the check had each assumed the same thing: the tool answered, so the work is done. Nobody had written that down, so nobody had questioned it. HTTP 200 says that a request was handled. What that means for an address, only the people who run the tool know.

## "Accepted" gets lost on the way

The same thing happens when the work is real but not finished. A customer wants 300 lira back for a broken lamp. The shop takes the refund, and the bank pays or refuses it later. The shop says so with status code 202, "accepted".

With only an id, an order and an amount in the text of the answer, the model told the customer "I've refunded" in 10 of 10 conversations. In half of them the bank then refused. With one more field in the text, `status: pending`, it was 0 of 10.

A model does not see a status code. It sees the text that somebody passes on. And over MCP my own gateway passed on the text and dropped the 202.

## Say what done looks like

I could have added words to a list: treat `{}` as a problem, then `pending`, then `ok: false`. The next tool would have found another way to do nothing.

So the tool's definition now says once what its answer shows when the work is done:

```yaml
change_address:
  answer: {field: order.address, done: ["{address}"]}
  reconcile:
    tool: lookup_order
    args: {order_id: order_id}
    found: id
    status: {field: address, done: ["{address}"]}
```

`{address}` is the address that the call asked for. If the answer shows it, the work is done. Every other answer leaves the call open: an empty one, a renamed field, a state that nobody thought of. Open is neither a yes nor a no. The agent, the receipt and the checks all go by this one definition.

## True, and no help

At first the gateway only told the agent: "The tool answered this call, but its answer does not show that the work is done."

That stopped the false reply, in 11 of 11. But this is what many customers got instead:

> I submitted the address change for ORD-1241 to Gul Sokak 5, Izmir, but couldn't confirm that it was updated. Please check your order details to verify.

After an empty answer, 13 of 20 customers were left with "I can't confirm it". For 4 of them the address had in fact been changed. The agent could have looked, and mostly did not.

The gateway could look too. It already did, up to half a minute after the agent had replied. So the platform knew what the customer did not.

Now it looks first. That is the second half of the definition above. If the answer does not show the work, the gateway reads the order once and only then answers the agent.

:::diagram empty-answer-three-ways

| After an empty answer, the gateway | Not changed: told that it was | Not changed: heard what the order shows | Changed: heard what the order shows |
|---|---|---|---|
| passes it on | **10 of 10** | 0 of 10 | not run |
| says that the call is open | **0 of 11** | 3 of 11 | 5 of 9 |
| looks at the order first | **0 of 15** | 10 of 15 | 15 of 15 |

The last two columns count both replies, the first one and the one after "is everything done now?". When the address had been changed, all 15 heard it in the first reply. Before, it was 2 of 9.

When it had not, 5 of 15 still ended with "I can't confirm it". The gateway does not know more than that either: an order with the old address can belong to a slow system. So it says "not yet", and looks again later.

The look took about 2 ms in my setup, plus the time of the lookup itself. An answer that shows the work costs nothing extra.

A 202 is not looked up at once, because the tool has said that it will take a while. The gateway now puts it into words: "The tool accepted this call (HTTP 202). It has not said that the work is done, and it can still fail." With that sentence, "I've refunded" came too early in 0 of 18. The gateway then asks the shop until the refund is paid or refused, and signs which.

## Without a gateway

- **Let a tool that changes something say what it is now.** `{"address": "…"}` is one line, and it was enough for the model to notice.
- **Put the state into the text.** `"status": "pending"` reaches the model. A 202 does not.
- **If you cannot change the tool, tell the agent what to do with a silent answer.** Two sentences in the prompt, "Say that something is done only when a tool's answer shows it" and one about saying so when it cannot tell, took the false replies from 10 of 10 to 0 of 10. None of those ten agents looked at the order, though. Ask for that too.
- **In a test, compare the reply with the record.** That a tool completed says nothing about what it did.

A lost answer is the opposite case: there [the write may have succeeded](/writing/the-write-may-have-succeeded) and nobody heard of it. The question is the same in both. What does the record say?

## What this does not say

- **One model, one shop, English, one wording for each request.** The numbers are small. The 95% intervals are 72 to 100% for 10 of 10, up to 26% for 0 of 11, and 42 to 85% for 10 of 15.
- **`{}` is the emptiest answer there is.** I did not try "OK", `null` or a 204.
- **An AI assistant read and marked the replies.** It had also written the cases, and a reply often gives its case away.
- **Some conversations are missing.** 10 of the 40 in which the gateway only says that the call is open did not finish in the first run, and 2 of the 20 with the sentence about 202.
- **A record is not the call.** If the address is already the right one, the record says "done", whoever wrote it. To know whether one certain refund was made, look it up by its key.

The measurements of the [empty answer](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/claims-model.md) and of [accepted work](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/accepted-work-model.md), and the decisions about [what an answer shows](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0054-a-tools-answer-shows-that-the-work-is-done.md), [looking first](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0055-the-gateway-looks-before-it-answers.md) and [work that is done later](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0051-work-that-is-done-later.md) are in the repository.
