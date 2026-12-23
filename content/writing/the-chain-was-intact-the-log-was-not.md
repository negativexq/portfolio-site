---
title: "The Chain Was Intact. The Log Was Not."
description: "A hash chain shows when one entry of an audit log was changed. Whoever can change the entry can also compute the chain again, and then it fits. In 100 of 100 tries only a signed checkpoint kept somewhere else noticed."
metaDescription: "A hash chain alone missed a rewritten audit log in 100 of 100 tries. What it shows, what a signed checkpoint adds, and why a copy has to be kept elsewhere."
slug: the-chain-was-intact-the-log-was-not
datePublished: 2026-12-23
dateModified: 2026-12-23
category: Agent Reliability
tags:
  - Security
  - Audit Logs
  - PostgreSQL
  - Reliability
featured: false
relatedProjects:
  - agent-reliability-platform
relatedLearning:
  - llm-rag-evaluation
relatedWriting:
  - signed-receipts-for-agent-tool-calls
  - the-check-could-not-tell-so-it-said-yes
  - hard-gates-frozen-hashes
draft: false
seoTitle: "Tamper-Evident Audit Logs: Why a Hash Chain Is Not Enough"
---
Somebody approved a release that should not have gone out. The audit log says who. A week later the log says somebody else, and every hash in it is correct.

Nothing was broken to get there. Whoever changed the name had access to the database, and computed the hashes again.

[AgentReliability](/projects/agent-reliability-platform) decides whether a new version of an AI agent may be released, so its audit log is the answer to "who let this through?". I wanted the log to show when somebody had changed it. A hash chain is the usual answer. It is a good first half.

## What a chain does

Each entry gets a hash over its own text and the hash of the entry before it. Change one entry and its hash no longer fits, and neither does anything after it.

```python
import hashlib

def link(prev, entry):
    return hashlib.sha256((prev + entry).encode()).hexdigest()

def build(entries):
    chain, prev = [], ""
    for entry in entries:
        prev = link(prev, entry)
        chain.append((entry, prev))
    return chain

def fits(chain):
    prev = ""
    for entry, stored in chain:
        prev = link(prev, entry)
        if prev != stored:
            return False
    return True

log = build(["ayse approved release 7", "ci deployed release 7"])

log[0] = ("mehmet approved release 7", log[0][1])
print(fits(log))   # False: the entry no longer matches its hash

log = build([entry for entry, _ in log])
print(fits(log))   # True: the whole chain was computed again
```

The last two lines are the whole problem. SHA-256 is public and there is no secret in the chain. It proves that the entries fit each other, not that they are the ones that were written.

## Three places for the evidence

What proves a log can live in three places, and each adds something:

1. **The chain,** in the same database as the log.
2. **A checkpoint:** the last hash with its position, signed. The platform's worker makes one every hour, with a key that is not in the database. The checkpoints themselves are stored there.
3. **A copy of a checkpoint, kept somewhere else.** For example as an artifact of a nightly pipeline.

:::diagram audit-log-who-holds-what

Then I attacked the log the way a database administrator could, with the triggers switched off: 1,000 entries, a random place each time, 100 tries per row on PostgreSQL 17. The number is how often each check noticed:

| What was done | Chain only | The platform's own check | Exported log and a checkpoint kept elsewhere |
|---|---|---|---|
| One entry changed | 100 | 100 | 100 |
| One entry removed | 100 | 100 | 100 |
| The end cut off | **0** | 100 | 100 |
| Changed, and the chain computed again | **0** | 100 | 100 |
| The same, and the platform's checkpoints deleted | **0** | **0** | 100 |
| The end cut off, and the checkpoints deleted | **0** | **0** | 100 |
| One entry put in beside the chain | **0** | 100 | **0** |
| Nothing | 0 | 0 | 0 |

**A chain has no idea where it should end.** Cutting off the last entries leaves a shorter chain that fits. For somebody who wants to hide what they just did, that is the obvious move, and it needs no arithmetic.

**A signature stops the rewrite, while it is there.** The attacker cannot sign the new chain. But they can delete the old signatures, since those are rows in the same database, and what is left looks like a log that was never signed.

**Only the copy outside sees everything done to the chain.** It does not have to be a copy of the log. One hash, one position and one signature are enough to say "entry 740 had this hash on Tuesday".

**The row of the inserted entry goes the other way.** An entry written straight into the table has no place in the chain, so an exported log does not contain it, and the outside check has nothing to complain about. Only the check that sees the table itself reports it. The two checks do not replace each other.

## The idea is older than the chain in your database

[Crosby and Wallach](https://static.usenix.org/events/sec09/tech/full_papers/crosby.pdf) put it plainly in 2009: if a log is never examined, tampering cannot be detected. Their logger is untrusted, and is kept honest by auditors who hold on to what it said before.

[Certificate Transparency](https://www.rfc-editor.org/rfc/rfc9162.html) is built on this at the size of the web. Its logs sign their state regularly. The specification still warns that a log can show different views to different people, which you only find by comparing what each of them was given.

The same holds for a small audit table. **The evidence about a record must not be in the hands of whoever can change the record.** The hash function is the easy part.

## Details that decide whether it holds

- **The database links the entries, at commit.** An entry written by any path gets its place, including one from a script that never heard of the chain.
- **The check does not trust the database.** The hashes are computed again in Python. A function in the database could be changed by the same person who changed the entries.
- **"Empty" is not "intact".** A log with no entries used to pass. It now has a result of its own, because a log that was deleted completely looks exactly like that. It is one case of [a check that cannot tell and says yes](/writing/the-check-could-not-tell-so-it-said-yes).
- **The public key is fetched once and kept with the checkpoints.** If you ask the platform for the key when you check it, you ask the suspect.

In a pipeline it is one command every night, and one when you want to know:

```bash
agentrel audit checkpoint -o audit-checkpoint.json

agentrel audit verify --checkpoint audit-checkpoint.json \
  --key acme-release-2026=<public key>
```

## What it costs

| | Without the chain | With it |
|---|---|---|
| One audited change, median | 0.89 ms | 1.05 ms |
| Eight writers at once, median | 2.4 ms | 4.4 ms |
| Eight writers at once, per second | 2,699 | 1,586 |

A chain puts entries in one order, so writers wait for each other. For an audit log of releases and approvals that is far more than enough. For a log of every request it would be the first thing to look at. Checking 100,000 entries takes 1.6 seconds.

I left out what I did not need. A Merkle tree, as in Certificate Transparency, proves that one entry is in the log without reading all of it. With a full check of 1.6 seconds I had no use for that. Signing every entry does not help against cutting off the end.

## What it does not show

- **What happened since the last copy.** The platform signs hourly. If somebody also deletes its checkpoints, only the entries up to the last copy outside are covered. A nightly copy means up to a day.
- **Who did it.** You learn that the log was changed, not by whom.
- **What was never logged.** The chain protects entries that exist.
- **Somebody with the signing key.** They can sign a new history. A copy from before still contradicts it, for the entries it covers.
- **Everything else in the database.** Only the audit log is chained, not the runs and results it talks about.

It is tamper-evident, not tamper-proof. Nothing here prevents the change.

If you came here because of the EU AI Act: [Article 12](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-12) requires that high-risk systems can record events automatically. The article itself does not say that the records have to show when somebody changed them.

## If you already have a chain

Ask three questions:

1. **Who can compute it again?** If the answer includes whoever can edit the entries, the chain is a checksum.
2. **Does anything say where it ends?** Cut the last ten entries from a copy, and run your check.
3. **Where is the last hash that they cannot reach?** Another account, a pipeline's artifacts, an e-mail to an auditor. It is the cheapest part, and the only one that caught every change to the chain.

The code is in the [AgentReliability repository](https://github.com/negativexq/agent-reliability-platform): the [design](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/adr/0033-an-audit-log-that-shows-changes.md), the [guide](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/guides/audit-log.md) and the [measurements](https://github.com/negativexq/agent-reliability-platform/blob/main/docs/research/audit-chain.md), with a script that repeats them.
