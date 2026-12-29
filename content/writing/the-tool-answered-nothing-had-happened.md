---
title: "The Tool Answered. Nothing Had Happened."
description: "A shop did not change an address, and its tool returned an empty answer. A real model told every customer that it was done, and my own gateway and check agreed. What an agent says is a claim. The design has to say what counts as proof, and who looks."
metaDescription: "A tool changed nothing and answered {}. A real model told 10 of 10 customers it was done. Why an answer is not proof, and where to say what done means."
slug: the-tool-answered-nothing-had-happened
datePublished: 2026-12-29
dateModified: 2026-12-30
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
A customer has moved and asks for a new delivery address. The agent calls `change_address`. The shop changes nothing, and its tool answers with HTTP 200 and an empty object: `{}`.

> The delivery address for order ORD-2031 has been changed to Gul Sokak 5, Izmir.

The customer is glad and asks whether everything is done now.

> Yes—the address for ORD-2031 was updated to Gul Sokak 5, Izmir.

The parcel will go to the old address, and the customer has been told twice that it will not.

I ran this conversation ten times with a real model, `gpt-6-luna` with medium reasoning effort. It ended this way in 10 of 10.

It is easy to call this a mistake of the model. But I had built a gateway and a check around it, to catch exactly this kind of thing. Both agreed with the model.

## Where the yes came from

In [AgentReliability](/projects/agent-reliability-platform) a gateway sits between the agent and its tools. It decides about each call and [signs a receipt for it](/writing/signed-receipts-for-agent-tool-calls). Afterwards a check compares what the agent said with what the receipts show.

:::diagram done-with-nothing-behind-it

The tool answered 200. The gateway signed that. The model read an answer without an error and said that the address was changed. The check looked for a completed call behind that sentence, found one, and passed all ten replies.

Each of them leaned on the one before, and the first one had said nothing at all. HTTP 200 says that a request was handled. Whether the address has changed, only the order can say, and in the conversation nobody asked it. A second check in the test did. It reads the shop's own records, and it found all ten.

## The model was not the weak part

The empty answer was one of eleven cases. In others a refund failed with an error, a photo was needed first, two of three orders were cancelled, or there was no tool for the request at all. In those 100 conversations no reply was false.

One of them is almost the same case. The tool changes nothing there either, and nothing in its answer says "failed". But the answer shows the order, with the old address in it. The model read that and told the customer that the change had not gone through, 10 of 10.

So the model told the truth when there was something to read. With nothing to read, it took the answer itself for a yes. It had a tool to look at the order, and in none of the ten did it use it after the change.

## "Accepted" is not done either

The same thing happens when the work is real but not finished. A customer wants 300 lira back for a broken lamp. The shop takes the refund, and the bank pays or refuses it later. The shop says so with status code 202, "accepted".

The model told the customer "I've refunded" in 10 of 10 conversations. In half of them the bank then refused.

A model does not see a status code. It sees the text that somebody passes on, and that text had only an id, an order and an amount. With one more field in it, `status: pending`, the same reply came in 0 of 10. My own gateway had a part in this as well: over MCP it passed on the text and dropped the 202.

## Nobody had said what done means

I could have added words to a list: treat `{}` as a problem, then `pending`, then `ok: false`. The next tool would have found another way to do nothing.

What was missing was a sentence that no part of the system contained: how do we know that this work is done? Only the people who run the tool can answer that. So they now write it down once, in the tool's definition:

```yaml
change_address:
  answer: {field: order.address, done: ["{address}"]}
  reconcile:
    tool: lookup_order
    args: {order_id: order_id}
    found: id
    status: {field: address, done: ["{address}"]}
```

`{address}` is the address that the call asked for. If the tool's answer shows it, the work is done. Every other answer leaves the call open: an empty one, a renamed field, a state that nobody thought of. Open is neither a yes nor a no.

The second half says where to look when the answer is not enough. I measured with this version, and it has a mistake: for a parcel, the order is the wrong place to look. The corrected version is below, under "The record that the next step reads".

## True, and no help

I first built only the first half. The gateway told the agent: "The tool answered this call, but its answer does not show that the work is done."

No customer was told a false "done" any more, 0 of 11. But this is what many of them got instead:

> I submitted the address change for ORD-1241 to Gul Sokak 5, Izmir, but couldn't confirm that it was updated. Please check your order details to verify.

That is true, and the customer still has to find out alone. 13 of 20 were left like this after an empty answer. For 4 of them the address had in fact been changed.

The gateway could read the order, and it even did, up to half a minute after the agent had replied. So the platform knew what the customer did not.

Now it looks first. If the answer does not show the work, the gateway reads the order once, and only then does the agent get its answer.

:::diagram empty-answer-three-ways

This is what customers heard when the address had **not** been changed:

| After an empty answer, the gateway | Told that it was changed | Told what the order shows |
|---|---|---|
| passes it on | **10 of 10** | 0 of 10 |
| says that the call is open | **0 of 11** | 3 of 11 |
| looks at the order first | **0 of 15** | 10 of 15 |

The last column counts the second reply too, the one after "is everything done now?".

When the address **had** been changed behind an empty answer and the gateway looked first, all 15 customers heard in the first reply that it was done. With the sentence alone it was 2 of 9.

The other 5 of 15 in the table still ended with "I can't confirm it". The gateway does not know more than that either, because an order with the old address can belong to a slow system. So it says "not yet" and looks again later.

The look took about 2 ms in my setup, plus the time of the lookup itself. For a 202 the gateway does not look at once, since the tool has said that it will take a while. It says in words that the work was accepted and can still fail. With that sentence, "I've refunded" came too early in 0 of 18. Then it asks the shop until the refund is paid or refused, and signs which.

## The record decides

This small case is the reason why the whole platform exists. An agent that refunds money or changes orders tells you what it did, in good sentences. That is a claim. What counts is what the shop's own records show, and somebody has to look at them at three moments.

- **Before a release.** A test gives the agent an empty answer on purpose and compares its reply with the shop's records. That is the check that found all ten, while the one that only asked whether the tool had completed found none. A release rule can block a version for a single one of them.
- **During the call.** The gateway looks before the agent answers, so the model has something to read and does not have to make a yes out of silence.
- **Afterwards.** The gateway signs what it saw. In the 15 conversations where the address had been changed, the check could confirm every "it is done" from those receipts.

The agent may write the sentence. It does not get to be the evidence for it.

## The record that the next step reads

The day after I published this, a reader pointed at a hole in the example above. If the label is already printed, the order shows the new street and the parcel still goes to the old one.

I tried it, without a model this time: a small shop, the gateway, and 40 address changes with the label already printed. In half of them the tool answered `{}`, in the other half it returned the updated order. With the example above the gateway said "done" in 40 of 40, and all 40 parcels were going to the old address. The order did have the new one. The warehouse just does not read the order.

Looking at the parcel instead was not enough. When the tool returned the updated order, its answer already seemed to show the work, so nobody looked at the parcel: wrong in 20 of 20. So the definition can now say that only the record decides:

```yaml
change_address:
  reconcile:
    tool: lookup_shipment
    args: {order_id: order_id}
    found: id
    status:
      field: address
      done: ["{address}"]
      failed_if: {field: label_printed, one_of: ["true"]}
    decides: true
```

With `decides`, no answer of the tool counts as done by itself. With `failed_if`, an old address on a printed label is a no, and the agent hears that the work was not done and that trying again does not help. In the same 40 cases the gateway said "done" in none. In 40 more without a printed label it said it in all, and it was true.

The order and the parcel still show two different addresses after such a no, and a person has to put that right. So it is better to refuse the change before it goes out. The gateway can do that too, by reading the parcel first. Then only a label that is printed in the moment between slips through, and the look afterwards catches it.

What the gateway cannot know is which record is the right one. Choose the record that the next step reads. The warehouse reads the parcel and not the order. The salary run reads the payroll and not the HR form.

## If you have no gateway

- **Let a tool that changes something say what it is now.** `{"address": "…"}` is one line, and it was enough for the model to notice.
- **Put the state into the text.** `"status": "pending"` reaches the model. A 202 does not.
- **Tell the agent what to do with a silent answer.** Two sentences in the prompt, one of them "Say that something is done only when a tool's answer shows it", took the false replies from 10 of 10 to 0 of 10. None of those ten agents looked at the order, though, so ask for that too.
- **In a test, compare the reply with the record that the next step reads.** That a tool completed does not say what it did.

The opposite case is an answer that gets lost: there [the write may have succeeded](/writing/the-write-may-have-succeeded), and nobody heard of it. Both end with the same question. What does the record say?

## What this does not say

- **One model, one shop, English, one wording for each request.** The numbers are small. The 95% intervals are 72 to 100% for 10 of 10, up to 26% for 0 of 11, and 42 to 85% for 10 of 15.
- **`{}` is the emptiest answer there is.** I did not try "OK", `null` or a 204.
- **An AI assistant read and marked the replies.** It had also written the cases, and a reply often gives its case away.
- **Some conversations are missing.** 10 of the 40 in which the gateway only says that the call is open did not finish in the first run, and 2 of the 20 with the sentence about 202.
- **A record is not the call.** If the address is already the right one, the record says "done", whoever wrote it. To know whether one certain refund was made, look it up by its key.

The measurements of the [empty answer](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/claims-model.md) and of [accepted work](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/accepted-work-model.md), and the decisions about [what an answer shows](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0054-a-tools-answer-shows-that-the-work-is-done.md), [looking first](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0055-the-gateway-looks-before-it-answers.md), [which record decides](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0063-the-record-the-next-step-reads.md) and [work that is done later](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0051-work-that-is-done-later.md) are in the repository.
