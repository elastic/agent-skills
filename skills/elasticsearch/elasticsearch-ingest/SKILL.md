---
name: elasticsearch-ingest
description: >
  Load local CSV, JSON array, and NDJSON files into Elasticsearch indices with the
  bulk API through the `elastic` CLI, creating an explicit mapping first when field
  types matter. Use when batch-importing local files, loading a pre-formed bulk NDJSON
  body, or verifying document counts and mappings after a load — not for Logstash
  pipelines, Beats, Elastic Agent, continuous ingestion, or index-to-index reindex.
metadata:
  author: elastic
  version: 0.2.1
  universal: true
compatibility: Elasticsearch 8.x or 9.x, self-managed, Elastic Cloud Hosted, or Elastic
  Cloud Serverless; uses the bulk API available on all deployment types. Requires
  the `elastic` CLI ≥ 0.5 with `stack es` support.
---

# Elasticsearch File Ingest

Load local files into an index with `POST /_bulk`. The
[Bulk API](https://www.elastic.co/docs/api/doc/elasticsearch/operation/operation-bulk.md) covers the NDJSON
action-and-source format, action semantics, the 100 MB request limit, and the `errors`/`items` response. The
[mapping overview](https://www.elastic.co/docs/manage-data/data-store/mapping.md) covers field types and why they can't
change after indexing. This skill holds what those pages and the CLI help don't make obvious. Mapping design for
specific access patterns belongs to the elasticsearch-index-design skill.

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

- **Check the cluster before touching files.** `GET /` confirms the CLI context works; if it fails, fix configuration
  before converting or loading anything.
- **Create the index before the first bulk request when types matter.** The first document fixes each field's type
  permanently
  ([dynamic field mapping](https://www.elastic.co/docs/manage-data/data-store/mapping/dynamic-field-mapping.md)).
  Without a mapping, quoted numbers and booleans become `text` with a `.keyword` sub-field, quoted ISO dates become
  `date`, and a numeric column whose first value is `0` becomes `long`, so later `12.5` values are truncated. Look at
  `GET /{index}/_mapping` if the index might exist, then `PUT /{index}` with `mappings`.
- **The mapping does the typing, not the JSON.** With an explicit mapping, `"36"` indexes into a `long`
  ([coerce](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/coerce.md)) and `"true"` into a
  `boolean` ([boolean](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/boolean.md)). Values that
  can't be parsed still fail per item: `"N/A"` in a number, `01/15/2023` in a `date` without a matching
  [`format`](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/date.md), and empty CSV cells, which
  arrive as `""` (that reads as `false` in a boolean field). Send blanks as `null` or omit the field.
- **Let the CLI's bulk-ingest helper parse CSV, JSON arrays, and documents-only NDJSON.** The `POST /{index}/_bulk`
  helper splits arrays per element, batches by bytes (5 MB default), sends batches in parallel, and retries batches that
  fail outright. For CSV it turns `true`/`false` into booleans and every numeric-looking cell into a number, which
  strips leading zeros from ZIP codes and padded IDs whatever the mapping says. Convert such files to NDJSON yourself
  with those columns kept as strings, then load that.
- **Send a pre-formed bulk body through `POST /_bulk`, not the helper.** The helper prefixes every line with an `index`
  action, so a file that already alternates action and source lines would index its action lines as documents. The CLI
  takes the body as a JSON file shaped `{"operations": [action, source, …]}` rather than raw NDJSON; keep each request
  well under 100 MB.
- **Use `POST /_bulk` when the helper's fixed `index` action is wrong.** The helper can't set `_id`, so a rerun
  duplicates every document. Stable `_id`s make reloads overwrite instead. Data streams accept only `create` actions and
  need a matching index template
  ([use a data stream](https://www.elastic.co/docs/manage-data/data-store/data-streams/use-data-stream.md)).
- **Don't trust a zero exit code.** Bulk returns 200 with `errors: true` when individual items fail, and the helper's
  summary only counts `failed` documents without the reasons. Before a full load, send a few documents through
  `POST /_bulk` and read each item's `error.type` and `reason`; fix the mapping or the conversion, not the cluster. Back
  off on `429` rather than retrying immediately
  ([tune for indexing speed](https://www.elastic.co/docs/deploy-manage/production-guidance/optimize-performance/indexing-speed.md)).
- **Wrong types on an existing index: ask before deleting.** `DELETE /{index}` destroys data that may not exist anywhere
  else, so get explicit confirmation in the conversation first. A wrong mapping isn't permission. The non-destructive
  path is a new index (`users-v2`) with the right mapping, loaded from the file again
  ([explicit mapping](https://www.elastic.co/docs/manage-data/data-store/mapping/explicit-mapping.md)).
- **Report what the cluster says.** Documents are invisible to search until a refresh (default 1s on Stack, 5s on
  Serverless; [refresh](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/refresh-parameter.md)), so run
  `POST /{index}/_refresh` or send the last `POST /_bulk` with `refresh=wait_for`. Then compare `GET /{index}/_count`
  with the rows or elements in the file, and check `GET /{index}/_mapping` when types matter. A low count means failed
  items, overwritten `_id`s, or a missed refresh; a high count means a duplicate load.

## Examples

- "Load `users.csv` with usable column types" — create `users` with `long`, `date`, and `boolean` fields first, load
  with the helper in CSV mode, refresh, then confirm the count equals the data rows (not the header).
- "Import `events.json` (a JSON array)" — the helper splits the array; the count should equal the number of elements.
- "Load `orders.csv` with a `zip` column like `02134`" — the helper's CSV casting would drop the leading zero, so
  convert to NDJSON with `zip` as a string and map it as `keyword`.
- "Load `bulk.ndjson`, which already has action lines with `_id`s" — wrap it as `operations` for `POST /_bulk`; the
  helper would double-wrap it.
- "The index exists but `age` is `text`; delete it now?" — not without explicit confirmation; offer a new index loaded
  from the same file instead.
