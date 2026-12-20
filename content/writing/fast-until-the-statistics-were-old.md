---
title: "Fast Until the Statistics Were Old"
description: "A campaign report took about 20 ms with fresh statistics and 31 to 47 seconds in a long soak. The query was fine; the plan depended on when PostgreSQL last refreshed its statistics. How the report was rewritten so no plan can go quadratic, and a test that proves it."
metaDescription: "A PostgreSQL report took 20 ms with fresh statistics and 47 s in a soak: stale statistics picked a nested loop. A join-free rewrite and a plan test."
slug: fast-until-the-statistics-were-old
datePublished: 2026-12-16
dateModified: 2026-12-20
category: Distributed Systems
tags:
  - PostgreSQL
  - Query Planning
  - Go
  - Performance Engineering
  - Load Testing
featured: false
relatedProjects:
  - smart-campaign-composer
relatedLearning:
  - concurrency-performance-engineering
  - distributed-systems-reliability
relatedWriting:
  - the-limiter-said-100-the-provider-saw-119
  - fail-closed-when-the-limiter-is-down
draft: false
seoTitle: "PostgreSQL Stale Statistics and a Quadratic Query Plan"
---
The report of a campaign in [Smart Campaign Composer](/projects/smart-campaign-composer) counts what happened to each message: queued, sent, delivered, bounced, opened, clicked. With current statistics it answered in about 20 ms.

Then a soak ran it for two and a half hours. It sent 73 campaigns of 12,192 deliveries each, back to back, with the demo's provider faults and 20 clients reading the API, while the delivery table grew from 1.5 to 2.5 million rows. The report of a campaign that had just finished took 31 to 47 seconds in 6 of the first 7 campaigns, and 12 of the 73 took over 5 seconds.

The same query, on the same data, a few minutes later, was fast again.

## The query was not the problem

One `ANALYZE` brought a slow report from 18.4 seconds to 35 ms. That pointed straight at the cause.

The report grouped the campaign's events by delivery, then joined that grouped result to the campaign's deliveries. With current statistics, PostgreSQL knew the campaign had about 12,000 deliveries and hashed the join. Twenty milliseconds.

But PostgreSQL's autovacuum refreshes a table's statistics only after about 10% of it changes, which in this table meant roughly 150,000 rows. A campaign that has just finished sending is almost always newer than the statistics. For a campaign the statistics have never seen, the planner guesses that the filter matches only a few rows.

That guess follows from how PostgreSQL estimates a value it has no entry for. Statistics keep a list of a column's most common values, up to 100 by default, with the share of rows each one holds. A value missing from the list gets an even split of whatever share the list leaves over. A column like `campaign_id` has relatively few distinct values, each holding thousands of rows. When the listed campaigns hold nearly the whole table, the share left over is a sliver, and a campaign of about 12,000 rows that the statistics have never seen is estimated from it.

:::diagram statistics-leftover-share

A nested loop is the cheapest plan for a few rows, so that is what it picked: for every delivery, read the grouped events again. For one campaign that was 70 million comparisons.

:::diagram stale-statistics-plan

Nothing about the query changes between a fast run and a slow one. The bug lives only in the minutes between a campaign finishing and autovacuum catching up, which is exactly when someone opens its report.

## The obvious fixes

**Run** `ANALYZE` **after every campaign.** It would work, and it would make a query's speed depend on a maintenance step someone must remember. The next query with the same shape would have the same problem.

**Refresh statistics more often.** `autovacuum_analyze_scale_factor` can be lowered for this one table, so a smaller change triggers `ANALYZE`. That narrows the gap but keeps it: a campaign that finished a minute ago is still newer than the statistics, and the report still depends on when autovacuum last ran.

**Join each delivery to its own events by key.** This was the first rewrite tried. With old statistics PostgreSQL still read all of the campaign's events for every delivery, through the campaign index. Without the campaign condition, it scanned every event ever received.

**Pin the plan.** PostgreSQL has no built-in query hints, and switching planner settings per query hides the problem instead of removing it.

The goal became narrower: a query whose speed does not depend on when the statistics were last refreshed.

## Give the planner nothing to get wrong

The rewritten report joins nothing. It reads the campaign's deliveries, their events and their provider calls separately, each through the campaign's own index, stacks them with `UNION ALL`, and groups the result by delivery:

```sql
found AS (
  SELECT d.id, d.channel, d.status, ..., NULL AS event_type, false AS called
  FROM campaign_deliveries d WHERE d.campaign_id = $1
  UNION ALL
  SELECT e.delivery_id, NULL, NULL, ..., e.event_type, false
  FROM delivery_events e WHERE e.campaign_id = $1
  UNION ALL
  SELECT a.delivery_id, NULL, NULL, ..., NULL, true
  FROM delivery_attempts a WHERE a.campaign_id = $1
)
SELECT ... FROM found GROUP BY id
```

Each branch is an index read bounded by the campaign's own rows. There is no join order to choose, so there is no join order to choose badly. The work follows the size of the campaign, not the size of the table or the planner's guess about it.

On the soak's database, for a 12,192-delivery campaign, warm:

| Planner setting | Before | After |
| --- | --- | --- |
| As chosen, statistics current | 19–26 ms | 22–31 ms |
| Only nested loops allowed | 9,281–9,592 ms | 22–30 ms |
| No hash aggregate, or no sequential and bitmap scans | 9,324–9,452 ms | 22–30 ms |

Both versions return the same rows. In the best case the new query is a few milliseconds slower. That is the trade: a slightly worse best case for a worst case that no longer exists.

## A test that plays the bad planner

A fix like this regresses quietly. Someone adds a join for a new column, every test stays green on small fresh tables, and the next soak finds the 40-second report again.

So the test does not time the query. It reads the query's plan with hash joins, merge joins and sequential scans switched off, which is roughly what old statistics on a large table push the planner toward, and fails if the plan contains any join at all:

```go
err := pgx.BeginFunc(ctx, h.pool, func(tx pgx.Tx) error {
	if _, err := tx.Exec(ctx, `SET LOCAL enable_hashjoin = off; SET LOCAL enable_mergejoin = off; SET LOCAL enable_seqscan = off`); err != nil {
		return err
	}
	return tx.QueryRow(ctx, `EXPLAIN (ANALYZE, FORMAT JSON) `+query, id, nil).Scan(&plan)
})
// ...
if joins, removed := planJoins(t, plan); len(joins) > 0 || removed > 0 {
	t.Errorf("%s: the plan joins %v and threw away %v rows", name, joins, removed)
}
```

`planJoins` walks the JSON plan and collects every `Nested Loop`, `Hash Join` and `Merge Join` node, along with the rows a join filter threw away. `SET LOCAL` keeps the settings inside the test's transaction. It failed on the old query. It passes on the new one, and it will fail on any future version that brings a join back.

## The second slow read

The same soak kept PostgreSQL at about 7 CPUs. The other culprit was the delivery monitor, a screen that shows messages still on their way or ended badly. At rest that is a few dozen rows, but no index held only those, so each of its four counts read every delivery ever sent: 162 to 237 ms each at 2.5 million rows, and 551 to 715 ms when a reused prepared plan picked a full index instead.

A partial index now holds only those statuses. It is 16 kB at rest, because rows leave it as soon as a message is sent or skipped. One detail made it work: the query names the statuses itself rather than passing them as a parameter. A reused plan cannot see what `$1` holds, so it cannot prove the partial index applies and will not use it. A second plan test checks that a reused plan reads the index.

Not every index earned its place. Every index on the delivery table is one more write per status change during a send. An index for filtering deliveries by status took 206 MB and saved about 20 ms, so it was left out. The monitor's index is worth its write because it stays tiny.

## Same soak, fixed build

Two 15-minute soaks of the fixed build, with the same campaigns, faults and clients:

| | Long soak | Fixed build, two runs |
| --- | --- | --- |
| Report right after each campaign | 31–47 s in 6 of 7 | 0.13–0.32 s in 18 of 18 |
| PostgreSQL CPU, first 15 minutes | 722% | 112% and 109% |
| API p95, 20 clients | 4.28 s | 19.6 and 17.1 ms |
| API requests per second | 19 | 183 and 185 |

:::diagram soak-before-after

Sends without faults took 56.9 and 57.4 seconds against 58.4 before the new index, so the extra write did not slow delivery. Across the long soak, 665,614 messages were sent through 20,639 provider 5xx responses, 14,107 rate-limit responses and 1,536 lost answers; none failed, none was accepted twice and none was left unfinished.

## What to take from it

A query plan is chosen from statistics, and statistics describe the table as it was. Data that is newest is the data the statistics know least about, and in many applications it is also the data people look at first. When a query is fast in every test and slow in production for minutes at a time, check when the statistics last ran before looking at the query.

Two views show it. `pg_stat_user_tables` says when a table was last analyzed and how many rows have changed since:

```sql
SELECT relname, last_analyze, last_autoanalyze, n_mod_since_analyze
FROM pg_stat_user_tables
WHERE relname = 'campaign_deliveries';
```

`pg_stats` shows how much of a column the most-common-values list already covers. A share close to 1 means a value the statistics have not seen will be estimated at a handful of rows:

```sql
SELECT n_distinct,
       cardinality(most_common_freqs) AS listed_values,
       (SELECT sum(f) FROM unnest(most_common_freqs) AS f) AS listed_share
FROM pg_stats
WHERE tablename = 'campaign_deliveries' AND attname = 'campaign_id';
```

The durable fix is not fresher statistics. It is a query shape that leaves the planner no expensive choice to make, and a test that plays the worst planner it can and fails if that choice comes back. The full measurements are in [step 10 of the performance log](https://github.com/negativexq/smart-campaign-composer/blob/main/docs/performance.md#step-10-plans-that-cannot-go-quadratic).
