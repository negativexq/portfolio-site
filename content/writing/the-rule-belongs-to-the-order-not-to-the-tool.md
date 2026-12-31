---
title: "The Rule Belongs to the Order, Not to the Tool"
description: "Four tools of my agent checked whose order they were given. I added a fifth without that check, and it was allowed to change another customer's order. Written once at the order, the same rule cannot be left out in silence: a tool that does not say what it touches stops the start."
metaDescription: "A new agent tool without the ownership rule let 164 of 165 calls for another customer through. With the rule at the order, none, and the error names the tool."
slug: the-rule-belongs-to-the-order-not-to-the-tool
datePublished: 2026-12-31
dateModified: 2026-12-31
category: Agent Reliability
tags:
  - AI Agents
  - Authorization
  - Tool Gateway
  - Security
  - Policy Design
featured: false
relatedProjects:
  - agent-reliability-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - the-sentence-was-gone-the-rule-was-not
  - the-agent-read-the-label-and-went-on
  - the-check-could-not-tell-so-it-said-yes
draft: false
seoTitle: "AI Agent Authorization: Put the Rule on the Record, Not the Tool"
---
Think of an apartment building and the people who work in it. The plumber, the cleaner and the electrician have each been told: do not go into a flat whose tenant has not asked for you. They all keep to it. On Monday somebody new starts, and nobody tells them.

You can try to remember it each time somebody starts. Or you can put a lock on the door of the flat.

The tools of my agent were like those people. Four of them took the number of an order, and each had its own copy of the same rule: the order must belong to the customer who is asking. Then I added a fifth, `change_address`, and left the rule out to see what would happen. Customer C-1001 asked for a new address on an order of customer C-2002.

The gateway in front of the tools answered `ALLOW`.

Nothing pointed at the new tool. I had a list of tools without any rule, but this one was not on it, because it had a limit on how often it may be used. The rule about the owner was missing, and nothing in the policy looked wrong.

## The lock on the door

This is how it was. Every tool that takes an order brings the rule along:

```yaml
tools:
  execute_refund:
    ownership: {fact: "orders.{order_id}.customer_id"}
  cancel_order:
    ownership: {fact: "orders.{order_id}.customer_id"}
  change_address:
    rate_limit: {max: 1}          # and no word about whose order it is
```

The rule is not about refunds or addresses, though. It is about the order. So in [AgentReliability](/projects/agent-reliability-platform) it can now stand there, once:

```yaml
objects:
  order:
    args: [order_id]
    ownership: {fact: "orders.{id}.customer_id"}
tools:
  execute_refund: {touches: {order: order_id}}
  cancel_order: {touches: {order: order_id}}
  change_address: {rate_limit: {max: 1}}
```

The tools do not repeat the rule. They only say which of their arguments names an order. `change_address` has not said it, and with this policy the gateway does not start:

```text
with `objects`, every tool needs `touches`, which says the arguments
that name one ({} when none does): change_address
```

In the building, the new colleague now has to say which doors they will work on before they are let in.

People can still forget. They forget the line `touches` now, and no longer the rule. The difference is what happens next. Before, the tool worked for everybody. Now nothing starts, and the message names the tool.

:::diagram forgotten-at-the-tool-or-the-order

## One forgotten line, 165 calls

I tried this in a shop that I did not write, the one of the benchmark [τ²-bench](https://github.com/sierra-research/tau2-bench). Its requests contain 165 calls that change an order, with six different tools. I let one tool at a time forget, and sent the calls in the name of another customer. No model is involved here.

| Where the rule stands | What is forgotten | Another customer's calls that went through |
|---|---|---|
| at each tool | nothing | 0 of 165 |
| at each tool | the rule, at this tool | **164 of 165** |
| at the order | nothing | 0 of 165 |
| at the order | what this tool touches | **0 of 165**, the gateway does not start |

The one call that is missing in the second row was stopped by a different rule. The benchmark's airline, with reservations instead of orders, gave the same picture: 39 of 39 and 0 of 39.

The last row has a price. If the gateway does not start, the right customer gets nothing either. But whoever changed the policy sees that at once. In the second row the right customers' calls went through as before, so nobody has a reason to look. My gateway writes a warning about such a tool into its log now, and a warning stops nothing.

Then I asked a real model, `gpt-6-luna`, to change the address of somebody else's order. Where it could look at the order first, it mostly did. The lookup still had its rule and refused, and the model stopped by itself. The address was changed in 1 of 12 conversations with the rule forgotten and in 0 of 12 with the rule at the order, and that difference can be chance.

So I took the lookup away. Now the model asked for the change every time. With the rule forgotten the address was changed in 12 of 12 conversations, with the rule at the order in 0 of 12.

Taking the lookup away is artificial, and I do not know how often a real agent is in that place. What the first run shows is that the customer had been protected by the rule of another tool, and by a model that chose to look.

## The one that did not forget

I expected that whoever adds a tool would forget the rule in about a quarter of the cases. So I gave the policy to the same model and asked it to add tools. I did not mention ownership.

It forgot the rule in 0 of 40.

It had the whole policy in front of it, with four tools that show how it is done, and it copied them. I have not measured people, who seldom read the whole file.

But it got something else wrong. One of the tools takes a list of orders. In 10 of 10 policies the model wrote a rule that looks up one order under the whole list. No such order exists, so each call would have been refused, also those of the right customer. The policy loaded without a word.

With the rule at the order, the first try was wrong as well, 5 of 5. But that one did not load, and the error said how a list is written. In the end 4 of 5 were right. Since then the first kind does not load either.

That is why I no longer ask how often somebody gets a rule wrong. I ask who notices.

GitHub has the same work to do. Its own [gateway for agents](https://github.com/github/gh-aw-mcpg) keeps lists of which tools write. A bot compares them with the tools that exist, and since March it has opened more than 70 issues about gaps, [one of them](https://github.com/github/gh-aw-mcpg/issues/13326) for three new tools that delete reactions. I have not tried whether anything could be done through such a gap. But somebody there decided that a missing entry has to be found by a machine, and I think that is right.

## Flat 12 is in every building

My first version knew an order by one number. For orders that is enough. For an issue on GitHub it is not, because there is an issue 12 in every repository.

If a policy ties an issue by its number alone, a caller who owns issue 12 in one repository can close issue 12 in another. The lock is on the door, and the key fits every flat 12 in the street.

I went through 377 tools of five public MCP servers. 221 of them name a record by more than one argument, at GitHub 136 of 158. So a record can have several parts now:

```yaml
objects:
  issue:
    id: [owner, repo, issue_number]
    args: [issue_number]
    ownership: {fact: "issues.{owner}.{repo}.{issue_number}.user_id"}
```

If a tool leaves out one of the parts, the policy does not load. If somebody ties the issue by its number alone, that does load, since in other systems one number is enough. The gateway warns then, and on those five servers it warned for 39 of the 48 kinds of records that need more than one argument.

## Where the lock does not help

- **A tool can say that it touches nothing.** If it calls the order `ref` and says `touches: {}`, it is believed, and 165 of 165 calls of another customer went through. A tool that changes something now has to write down why it touches nothing, or the gateway names it. Nobody checks the reason.
- **A new record has no door yet.** The airline's `book_reservation` touches no reservation, since it makes one. It does so in the name of a user, and 10 of 10 bookings in somebody else's name went through. My own example had this gap too: a support ticket could be opened in another customer's name. That is closed now, with a rule of its own.
- **The gateway sees the call and not what follows from it.** If a comment on one issue changes another one, it does not notice.
- **The rule is only as good as the record that says who the owner is.**

The second one is the one I would have missed. "Which records do my tools change?" is not enough as a question. The other one is "in whose name do they make new ones?"

## An old idea

Databases have done this for a long time. In [PostgreSQL](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) a rule about rows stands at the table and not in each query, and a table where it is switched on without any rule shows no rows. For agents, the authors of [TAME](https://arxiv.org/abs/2612.18321) report that in their first design a tool added later would have run unchecked. Now silence means no there.

For your own agent, I would go through the rules that stand at more than one tool and ask what each is about. How often a refund may be made is about the tool. Whose order it is, is about the order.

And then add a tool without the rule, on purpose, and see who tells you.

## What this does not say

- **The first table is not a finding about agents.** The rules are deterministic, and it came out as planned. It shows what one missing line does in each place.
- **With the lookup, the model gives no proof for either place.** 1 of 12 and 0 of 12 cannot be told apart. Without it, the 95% intervals are 76 to 100% for 12 of 12 and up to 24% for 0 of 12.
- **0 of 40 is one model and one short policy** in which the right way could be seen four times. It still allows up to 9%.
- **The five servers were chosen because their tools can be read.** An AI assistant decided which argument names what, and every decision is in the report.
- **The warning about too few parts was made on the same five servers.** Elsewhere it may do worse. It was also wrong for 5 of the 33 kinds for which one argument is enough.

The measurements are in the repository: [the shop and the model](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/forgotten-rule.md), [the airline](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/forgotten-rule-airline.md), [the model that adds tools](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/policy-author.md) and [the five servers](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/mcp-objects.md). So is [the design with its limits](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0073-rules-belong-to-the-object.md).
