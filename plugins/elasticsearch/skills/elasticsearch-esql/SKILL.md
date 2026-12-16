---
name: elasticsearch-esql
description: >
  Write and run ES|QL (Elasticsearch Query Language) queries: discover the schema,
  choose commands the cluster version supports, and execute them through the elastic
  CLI. Use when the user wants to query, search, or analyze Elasticsearch data, aggregate
  logs or metrics (including TS and PROMQL on time series data streams), translate
  Query DSL to ES|QL, or build ES|QL for Kibana charts and dashboards.
metadata:
  author: elastic
  version: 0.11.3
  universal: true
compatibility: Elasticsearch 8.14 or later, self-managed, Elastic Cloud Hosted, or
  Elastic Cloud Serverless; individual ES|QL commands and functions are version-gated
  by their docs applies-to tags. Requires the `elastic` CLI ≥ 0.2 with `stack es`
  support.
---

# Elasticsearch ES|QL

Run ES|QL with `POST /_query`. The [ES|QL reference](https://www.elastic.co/docs/reference/query-languages/esql.md)
covers [syntax](https://www.elastic.co/docs/reference/query-languages/esql/esql-syntax.md),
[commands](https://www.elastic.co/docs/reference/query-languages/esql/esql-commands.md),
[functions and operators](https://www.elastic.co/docs/reference/query-languages/esql/esql-functions-operators.md),
[limitations](https://www.elastic.co/docs/reference/query-languages/esql/limitations.md), and the
[REST API](https://www.elastic.co/docs/reference/query-languages/esql/esql-rest.md). Each page's `applies-to` tags give
version and Serverless support — compare them with `version.number` and `build_flavor` from `GET /`. This skill holds
what those pages do not make obvious.

<!-- begin-partial: preamble -->

## Environment Configuration

This skill executes Elasticsearch operations through one of two interfaces:

- **`elastic` CLI:** works with on-prem clusters, Elastic Cloud Hosted deployments, and Elastic Cloud Serverless
  projects.
- **mcp.elastic.co:** a remote MCP server, accessible at `https://mcp.elastic.co/mcp`. It works with Elastic Cloud
  Serverless projects only.

**Choose the interface.** Use the first rule that applies:

1. The user explicitly states the interface (CLI or MCP): use that one.
2. The `elastic` CLI is installed: use the CLI.
3. The mcp.elastic.co tools are available: use mcp.elastic.co, unless the user has said they are working with an on-prem
   cluster or an Elastic Cloud Hosted deployment. Do not ask whether the cluster is Serverless before trying:
   `list_projects` shows what projects mcp.elastic.co can reach.
4. Neither is available, or mcp.elastic.co is the only one available and cannot reach the user's cluster: stop and tell
   the user the task needs an interface that can. Ask the user whether they have an existing cluster they want to work
   with. If they don't and it's a new usage of Elastic, recommend mcp.elastic.co. Otherwise, recommend mcp.elastic.co
   for Elastic Cloud Serverless, and the CLI for on-prem clusters or Elastic Cloud Hosted deployments. Ask which the
   user has when it is unclear. Offer to set up the recommended interface, either by following the
   [CLI installation instructions](https://www.elastic.co/docs/reference/elastic-cli/cli/installation.md) or by
   connecting the MCP server, and continue once the user agrees and the interface works.

Stay with the chosen interface for the whole task so every operation reaches the same destination. Do not guess
credentials, call the HTTP API directly, or attempt other workarounds.

**Translate operations.** This skill references operations in HTTP-shorthand form (e.g., `GET /`, `GET /_cat/indices`,
`GET /{index}/_mapping`, `GET /{index}/_settings/index.mode`, `POST /_query`). Look up each shorthand in the reference
for the interface in use, and run it through that interface, replacing each `<placeholder>` with the value the process
calls for.

- **`elastic` CLI:** the [CLI operations](references/cli-operations.md) reference maps each shorthand to the equivalent
  `elastic` CLI command. Check the command's `--help` before adding flags a row doesn't show.
- **mcp.elastic.co:** the [MCP operations](references/mcp-operations.md) reference maps each shorthand to the equivalent
  tool call.
  - Call `list_projects` first and pass the chosen project's `id` as `<project-id>`. Ask the user when several projects
    could apply, and skip any marked `restricted`. When no listed project is the one the user is working with,
    mcp.elastic.co cannot reach their cluster: apply rule 4 instead of continuing.
  - `arguments` mirrors the REST request as `path`, `query`, and `body`.
  - Call `describe_tool` before adding arguments a row doesn't show, and `discover_tool` to find the `api` for an
    operation the table doesn't list.

For both interfaces, a row whose cell starts with `Gap:` cannot run through that interface. Check whether the other
interface's reference has an invocation for the operation. If so, tell the user the operation needs the other interface,
and offer to set it up when it is not available. Switch to it for the rest of the task only after the user agrees and
confirms it reaches the same cluster or project.

<!-- end-partial: preamble -->

## Guidelines

### Before writing the query

- **Gate every feature on the cluster.** `build_flavor: serverless` has every released feature, and its `version.number`
  is not a feature signal
  ([Serverless differences](https://www.elastic.co/docs/deploy-manage/deploy/elastic-cloud/differences-from-other-elasticsearch-offerings.md)).
  On Stack, strip `-SNAPSHOT` and compare major.minor with the tag of each command and function you plan to use. A
  feature newer than the cluster fails the whole query, so fall back and say so rather than silently dropping the part
  of the question it answers:
  - `DEDUP` (Serverless only) → `LIMIT 1 BY cols` on 9.4+ (`SORT` first picks the kept row), or `STATS BY cols`.
  - `WHERE x NOT IN (FROM idx | KEEP c)` → `LOOKUP JOIN idx ON x == c | WHERE c IS NULL` (`IS NOT NULL` for `IN`);
    before 9.2 there are no `ON` expressions, so `RENAME x AS c` first.
  - `IP_LOCATION` → `ENRICH` with an IP-range
    [enrich policy](https://www.elastic.co/docs/reference/query-languages/esql/esql-enrich-data.md) or the ingest
    `geoip` processor; there is no other query-time GeoIP.
  - `FIELD_EXTRACT` on a `flattened` field →
    `FROM idx METADATA _source | EVAL v = JSON_EXTRACT(_source, "$.labels.key")` (9.4+); `labels.key` and
    `JSON_EXTRACT(labels, …)` do not work, and keys that were stored pre-dotted need `COALESCE` with
    `"$.labels[\"k.sub\"]"`.
- **Read the schema; never guess names.** Index and field names vary per deployment, so list candidates with
  `GET /_cat/indices` and read `GET /{index}/_mapping`. Datasets do not appear in those listings. Discover them with
  `GET /_query/dataset`, then read their columns with `FROM <dataset> | LIMIT 0`. Query one index unless the user asks
  for several; merging different schemas with `COALESCE` usually answers a different question. For a data stream, use
  the stream name from `GET /_resolve/index/{name}`, not a `.ds-` backing index.
- **Pick `TS` for time series data streams.** If `GET /{index}/_settings/index.mode` is `time_series`, `FROM | STATS`
  silently mis-aggregates counters and uneven intervals
  ([TS command](https://www.elastic.co/docs/reference/query-languages/esql/commands/ts.md)). On 9.4+, run
  `TS <stream> | METRICS_INFO` first: its `metric_type` decides `RATE` versus gauge functions, and its `field_type`
  tells you whether a `histogram` needs a cast before percentiles
  ([histogram fields](https://www.elastic.co/docs/reference/query-languages/esql/esql-histogram-fields.md)). Sliding
  window rules changed in 9.4 and 9.6; check the
  [time series aggregation functions](https://www.elastic.co/docs/reference/query-languages/esql/functions-operators/time-series-aggregation-functions.md)
  tags before mixing windows. `TBUCKET` takes only an interval. Name it and do not pass `@timestamp`; that signature
  belongs to `BUCKET`:

  ```esql
  TS metrics
  | WHERE TRANGE(1 hour)
  | STATS rate = SUM(RATE(requests)) BY bucket = TBUCKET(5 minutes), host
  | SORT bucket
  ```

  `TBUCKET(@timestamp, 5 minutes)` fails on 9.4 and 9.5. Filter the window with `TRANGE`, not `WHERE @timestamp`.

- **Use `PROMQL` only when the user thinks in PromQL** or is porting a Prometheus dashboard or alert; read
  [PROMQL command](https://www.elastic.co/docs/reference/query-languages/esql/commands/promql.md) before writing one.

### Writing the query

- **Answer exactly what was asked.** Keep only the fields that answer the question, and don't add filters, indices, or
  time ranges the user didn't ask for — "errors" does not mean `OR level == "ERROR"`.
- **Prefer one analytic query over several basic ones.** `CATEGORIZE` for "find patterns" (it must be the first `BY`
  key), `CHANGE_POINT` for "when did it spike" (it orders by its `ON` key, so no `SORT` is needed), `INLINE STATS` for
  "compared with the average", and `LAST(x, @timestamp)` or `LIMIT 1 BY` for the latest value per group instead of
  sorting each group
  ([aggregation functions](https://www.elastic.co/docs/reference/query-languages/esql/functions-operators/aggregation-functions.md)).
- **Drop SQL habits; they parse as errors or wrong answers.** Strings take double quotes; `CASE(cond, val, …)` is a
  function; `STD_DEV`, not `STDDEV`; `CONCAT`, not `+`. `DATE_EXTRACT` takes a quoted ChronoField part such as
  `"month_of_year"` or `"hour_of_day"` (there is no `"quarter"` or `"week"`,
  [DATE_EXTRACT](https://www.elastic.co/docs/reference/query-languages/esql/functions-operators/date-time-functions/date_extract.md)),
  and subtracting two datetimes is rejected — use `DATE_DIFF`. `SUBSTRING`, `SPLIT`, and `LOCATE` exist; `INSTR`,
  `STRPOS`, and `REGEXP_EXTRACT` do not
  ([string functions](https://www.elastic.co/docs/reference/query-languages/esql/functions-operators/string-functions.md)).
- **`LIKE` wildcards are `*` and `?`**, not SQL `%` and `_`, which match literally and return nothing
  ([operators](https://www.elastic.co/docs/reference/query-languages/esql/functions-operators/operators.md)).
- **`!=` drops rows where the field is null**, unlike Query DSL `must_not`. Add `OR field IS NULL` when missing values
  should count as "not x".
- **Backquote names that collide with keywords** (`by`, `on`, `first`, `last`, …) and on any unexplained parse error on
  a name ([identifiers](https://www.elastic.co/docs/reference/query-languages/esql/esql-syntax.md)).
- **Convert keyword IPs with `TO_IP`.** Implicit casting only covers string literals, so a keyword column fails in
  `CIDR_MATCH`, IP comparisons, IP join keys, and `IN (FROM …)`
  ([IP functions](https://www.elastic.co/docs/reference/query-languages/esql/functions-operators/ip-functions.md)).
- **Cast `flattened` sub-keys.** `FIELD_EXTRACT` returns `keyword`, so numeric and date comparisons are lexicographic
  until you cast
  ([FIELD_EXTRACT](https://www.elastic.co/docs/reference/query-languages/esql/functions-operators/string-functions/field_extract.md)).
- **`IP_LOCATION`, `URI_PARTS`, `USER_AGENT`, and `REGISTERED_DOMAIN` are pipe commands** with a target prefix
  (`| URI_PARTS u = url`), not functions; parse URLs with them rather than `DISSECT`. The first `IP_LOCATION` run on a
  cluster may return the `_ip_location_database_unavailable_*` sentinel while the database downloads
  ([IP_LOCATION](https://www.elastic.co/docs/reference/query-languages/esql/commands/ip-location.md)).
- **Metadata columns must be requested.** `_index`, `_id`, and `_score` exist only after `FROM … METADATA _index`
  ([metadata fields](https://www.elastic.co/docs/reference/query-languages/esql/esql-metadata-fields.md)).
- **Re-sort after `LOOKUP JOIN`.** Join output may not keep a preceding `SORT`, so for top-N, `SORT | LIMIT` to cut
  enrichment cost, join, then `SORT` again. A join after `STATS` works on any key the aggregation kept. Lookup columns
  keep their own names; don't table-qualify them
  ([LOOKUP JOIN](https://www.elastic.co/docs/reference/query-languages/esql/esql-lookup-join.md)).
- **Parameters:** `?name` binds a value and `??name` binds a field or function name (9.1+); pass them with `--params`
  rather than splicing user input into the query string.

### Search

- **Start with `MATCH`** on one real field — not `"title,content"`; combine fields with `OR` or use `QSTR`. Don't add
  keyword filters next to it that the user didn't ask for, and add `METADATA _score | SORT _score DESC` when the user
  wants ranked results ([ES|QL for search](https://www.elastic.co/docs/solutions/search/esql-for-search.md)). Function
  options are maps: `MATCH_PHRASE(f, "q", {"slop": 2})`.
- **For relevance search on a content index, retrieve, fuse, then rerank.** Pull 50–200 candidates per branch (lexical
  `MATCH`, semantic `MATCH` on `semantic_text`, `KNN` on `dense_vector`) in a
  [`FORK`](https://www.elastic.co/docs/reference/query-languages/esql/commands/fork.md), merge with
  [`FUSE`](https://www.elastic.co/docs/reference/query-languages/esql/commands/fuse.md), and rerank the top of the list.
  With no semantic field, lexical retrieval plus `RERANK` still beats stopping at "semantic search unavailable".
  `RERANK` rewrites `_score` but doesn't re-sort, so `SORT _score DESC` after it
  ([RERANK](https://www.elastic.co/docs/reference/query-languages/esql/commands/rerank.md)).
- **`COMPLETION` needs a `completion` inference endpoint**; `chat_completion` endpoints are rejected
  ([COMPLETION](https://www.elastic.co/docs/reference/query-languages/esql/commands/completion.md)).

### PROMQL

Use `PROMQL` as the source command, select the user's index with `index=`, and wrap the PromQL expression in
`result_name=(...)`. Preserve the user's expression and append regular ES|QL pipes after it. For example:

```esql
PROMQL index=metrics-host cpu=(avg by (host) (system_cpu_utilization))
| SORT step
```

- **Check Prometheus compatibility and version tags before writing the query.** Read the compatibility section of the
  [PROMQL command reference](https://www.elastic.co/docs/reference/query-languages/esql/commands/promql.md), plus the
  [functions](https://www.elastic.co/docs/reference/query-languages/promql/functions.md) and
  [operators](https://www.elastic.co/docs/reference/query-languages/promql/operators.md). On an unsupported-construct
  error, explain the cluster limitation and offer an equivalent `TS` query if one exists. For unsupported top/bottom-N
  functions, rank each evaluation step with `SORT step, value DESC | LIMIT n BY step` (`ASC` for bottom N).
- **Group by labels needed in later pipes.** `_timeseries` is opaque to `STATS`, `WHERE`, and `LOOKUP JOIN`; dotted
  labels are nested in its JSON. Expose the needed labels with `by (...)` and use `LOOKUP JOIN` after `PROMQL` for
  enrichment. For one value overall, aggregate across series without grouping.
- **Check metric and label names when the result is empty.** Unknown names return no rows rather than an error; use
  `TS <index> | METRICS_INFO` to discover the available metrics.
- **Keep every requested expression.** Combine expressions only when they form one value; otherwise run one query per
  expression, since each `PROMQL` command accepts one expression.
- **Use `step` for the time axis and sort by it when ordered output is requested.** Kibana charts order it themselves;
  don't add `WHERE @timestamp`, `BUCKET`, or `TBUCKET` after `PROMQL`. Use an instant query for metric/gauge charts and
  rankings when supported. On 9.4, use a range query with `step = end - start` and epoch-aligned `start` for one value
  per series; an unaligned window can return two rows. Outside Kibana, compute absolute timestamps for relative ranges
  and pass Unix timestamps in seconds, not milliseconds.

### Context-specific

- **Kibana panels get their time range from the date picker.** Don't write `@timestamp` ranges into them; use
  `?_tstart`/`?_tend` when the time field isn't `@timestamp`
  ([ES|QL in Kibana](https://www.elastic.co/docs/explore-analyze/query-filter/languages/esql-kibana.md)).
- **Approximation returns estimates.** `SET approximation=true;` needs an Enterprise subscription outside Serverless;
  report its confidence-interval columns and never present the numbers as exact
  ([query approximation](https://www.elastic.co/docs/reference/query-languages/esql/esql-query-approximation.md)).
- **Data Federation is experimental.** Use it only when the user asks to query files in place, discover columns with
  `FROM <dataset> | LIMIT 0`, and never create a dataset to answer a question about indexed data
  ([Data Federation](https://www.elastic.co/docs/reference/query-languages/esql/esql-data-federation.md)).
- **Translating Query DSL changes semantics in places.** `must_not` keeps documents missing the field and `!=` drops
  them; `should` boosting has no direct equivalent (use the `MATCH` `boost` option or `FUSE` weights); a `terms` lookup
  becomes `IN (FROM …)` or `LOOKUP JOIN`; `collapse` becomes `LIMIT 1 BY`; pipeline aggregations such as
  `cumulative_sum` have no equivalent; and `SAMPLE` does not extrapolate counts the way `random_sampler` does
  ([Query DSL](https://www.elastic.co/docs/explore-analyze/query-filter/languages/querydsl.md)).

### Running the query

- **Run with `--format tsv` and a `LIMIT`** for readable, bounded output. On an error, fix the specific issue the
  message names and re-run once; if it fails again, show the user the error instead of guessing.

## Examples

- "Top 10 users by spend, with their names from `customers`" — `STATS … BY customer_id | SORT | LIMIT 10`, then
  `LOOKUP JOIN customers ON customer_id`, then `SORT` again because the join may reorder rows.
- "Hosts not in our allow list" on Stack 9.4 — `IN (FROM …)` is not available there, so
  `LOOKUP JOIN allow_list ON host == allowed_host | WHERE allowed_host IS NULL`, and say why.
- "Request rate per service over the last hour" on a TSDS — `METRICS_INFO` shows `requests` is a counter, so
  `TS metrics | WHERE TRANGE(1 hour) | STATS SUM(RATE(requests)) BY service.name, TBUCKET(5 minutes)`.
- "Error log patterns per hour" — `STATS c = COUNT(*) BY CATEGORIZE(message), BUCKET(@timestamp, 1 hour)`; the reverse
  key order fails to parse.
- "Status isn't `active`" on a field some documents lack — `WHERE status != "active" OR status IS NULL`, matching what a
  DSL `must_not` returned.
- "Traffic from private ranges" where `source.ip` is `keyword` —
  `WHERE CIDR_MATCH(TO_IP(source.ip), "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")`.
