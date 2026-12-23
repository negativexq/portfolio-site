---
title: "Two Names Approved the Release. One Person Held Both."
description: "Whoever creates a release cannot approve it, so there had to be a second person. But the check compared names, and an admin could make an API key in the reviewer's name. How one release passed that way, and why a new key can no longer sign for anybody unless its owner asked for that."
metaDescription: "The creator of a release could not approve it, but a key in the reviewer's name could. Why API keys should not sign for people, tested before and after."
slug: two-names-approved-the-release-one-person-held-both
datePublished: 2026-12-24
dateModified: 2026-12-24
category: Agent Reliability
tags:
  - AI Agents
  - Security
  - Authorization
  - Release Gates
  - API Keys
featured: false
relatedProjects:
  - agent-reliability-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - same-image-different-agent
  - the-chain-was-intact-the-log-was-not
  - the-check-could-not-tell-so-it-said-yes
draft: false
seoTitle: "Can an AI Agent Approve Its Own Release? Keys vs. People"
---
A new version of a refund agent has passed every automated rule. The policy still asks for a person, so the release stands at `REVIEW`. The admin who created it tries to approve it and is refused: the creator of a release cannot review it.

Then the same admin makes an API key in the reviewer's name, sends the same request with that key, and the release is `PASS`. The record says that `reviewer@agentrel.local` approved it. The reviewer never saw it.

This was my own platform, [AgentReliability](/projects/agent-reliability-platform), until 23 December 2026. The check for a second person was there, it was tested, and it did what it said. It compared two names.

## A key knows an account, not a person

Separation of duties is an old idea. In [NIST's glossary](https://csrc.nist.gov/glossary/term/separation_of_duty) it is the principle that "no user should be given enough privileges to misuse the system on their own."

The word that causes trouble is "user". A system sees accounts. While people sign in and click a button, an account and a person are close enough to the same thing. An API key takes that apart. It carries the account's name and its rights to wherever somebody pastes it: a script, a pipeline, the settings of a coding agent.

GitHub has the same two sides. An environment can [prevent self-reviews](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments), so whoever starts a deployment cannot approve it. There is also a [separate setting](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository) for whether a workflow may approve pull requests, and in a new personal repository it may not. The first asks which account it was. The second asks whether it was a person at all.

I had the first and only half of the second. Keys for pipelines and for coding agents could not approve anything. Every other key could, and "every other" was what you got if you did not choose.

So the principle I ended up with is: **a key can do work in somebody's name. It should not sign in somebody's name unless that person asked for exactly that.**

## The same release, before and after

I ran the version from before the change and the current one side by side, each with a fresh database. The release is always one that the admin created, with every automated rule passed and only the review missing.

| Who approves it | Before | After |
|---|---|---|
| The admin, with their own key | refused | refused |
| The admin, with a key they made in the reviewer's name | **passed** | refused |
| A script, with a key of the reviewer where nobody chose what it is for | **passed** | refused |
| A pipeline, with a CI key of the reviewer | refused | refused |
| The reviewer, with a key they made for signing | no such key | passed |

The second row needs an admin who wants to get around the rule. The third needs nobody. A reviewer makes a key for a script or an agent, leaves the form as it is, and from then on that program can approve releases. If it is a coding agent, it also reads traces, and a trace holds [text that strangers wrote](/writing/the-tool-was-reviewed-then-its-description-changed).

No model is involved in this test. It is a question about the code around the agent, and the answer is the same every time.

## Three changes

:::diagram key-that-cannot-sign

**1. The default cannot sign.** A key that somebody makes without choosing has the whole role of its owner, except for what a person signs for. This is the change that matters most, because a safe option that has to be picked protects the people who already thought about it.

**2. A key that can sign has to be asked for, by its owner.** It is called a full key, and the form says what it means before it is made: whoever holds it can approve a release in your name. Nobody can make one for somebody else, admins included. The list of keys shows which ones can sign.

**3. What a person signs for is written down in one place.** That is a mark on the route, and it covers more than approvals.

The core of it fits on one screen:

```python
RANK = ["viewer", "engineer", "reviewer", "admin"]

# action: (lowest role, does a person sign for it?)
ACTIONS = {
    "run an evaluation": ("engineer", False),
    "approve a release": ("reviewer", True),
    "invite a member": ("admin", True),
}

def make_key(by, owner, use="api"):
    if use == "full" and by != owner:
        raise PermissionError("a full key signs in its owner's name: only they can make it")
    return use

def may(role, action, key=None):
    """`key` is what the key was made for, or None for a person who is signed in."""
    lowest, person = ACTIONS[action]
    if person and key not in (None, "full"):
        return False
    return RANK.index(role) >= RANK.index(lowest)

script = make_key("rita", "rita")               # nobody chose anything: "api"
may("reviewer", "run an evaluation", script)    # True
may("reviewer", "approve a release", script)    # False
may("reviewer", "approve a release")            # True, signed in
```

## The doors nobody had marked

The third change took the most thought. If a key cannot approve a release, but can invite a new member with the reviewer role, it can still approve a release. It just takes two more steps.

So there are two questions for every route: does a person sign here, and **does this decide who can sign?** The second list is longer than I expected. Members and their roles are on it, and so are password links, keys, and the gateways whose [signed receipts](/writing/signed-receipts-for-agent-tool-calls) count as evidence. So is the setting that says what production asks for.

I compared the routes of the two versions. There are 49 with which a reviewer or an admin can change something. Before, 4 of them carried the mark. Now 20 do. The 16 that were missing had never been a problem, because no narrow key of that time could reach them. They would have become one on the day I added a default key with its owner's whole role.

That is why a test now goes through all routes of this kind. It fails when a new one is neither marked as a person's nor on the list of those a key may use. I would rather be asked than remember.

## The price

- **A script that approves stops working.** Somebody has to make a full key for it, on purpose. Approving from the command line needs one as well.
- **Old keys keep what they had.** Nothing breaks on the day of the update, and nothing gets safer by itself either. You have to look through the list and replace them.
- **A team of one has nobody to ask.** That was already true of the rule. Now there is one way less around it.

## What it still cannot tell

- **Who holds a full key.** In an agent's hands it is a person, as far as the platform can see. The same goes for an agent that controls a browser in which somebody is signed in.
- **Who runs the server.** The script that makes the first keys there makes full ones, for any member.
- **An admin who really wants to be two people.** At the console an admin can invite a second address of their own, or make a password link for the reviewer. Both are in the [audit log](/writing/the-chain-was-intact-the-log-was-not) with the admin's name. That helps afterwards and stops nothing.
- **Whether the reviewer read anything.** A click by the right person is still only a click.
- **Everything else a role can do.** With an admin's default key you can still change alert rules or delete traces. If a script needs less, give it a member with a smaller role.

## Look at your own approvals

1. **Find the rule that asks for a second person,** and see what it compares. It is probably an account id or an e-mail address.
2. **Try to pass it alone.** Create something, make a key or a token for a colleague's account if you can, and approve it. Do it in a test environment, and tell the colleague.
3. **See what a key gets when nobody chooses.** In many systems it is everything.
4. **List what decides who can sign,** and give it the same protection as the signature.

We ask for a person because a person can be asked later why they said yes. A key has no answer to that.

The code is in the [AgentReliability repository](https://github.com/negativexq/agent-reliability-platform): the [design](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0043-a-key-does-not-sign.md), the [narrow keys that came before it](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0032-keys-that-hold-less-than-their-member.md) and the [tests](https://github.com/negativexq/agent-reliability-platform/blob/main/tests/integration/test_scoped_keys.py).
