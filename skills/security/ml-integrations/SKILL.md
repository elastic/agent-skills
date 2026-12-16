---
name: security-ml-integrations
description: >
  Install and manage Elastic security ML integration packages (beaconing, ded, dga,
  lmd, pad, problemchild, security_ai). Handles the full lifecycle: pre-flight checks,
  Fleet package install, component templates, ingest pipelines, transforms, data views,
  ML anomaly detection jobs, and detection rules. Use when a user asks to install,
  set up, check the status of, or troubleshoot a security ML integration package,
  including the technical preview Security for AI package.
metadata:
  author: elastic
  version: 0.2.2
  universal: true
compatibility: Requires Kibana 9.4+ with Fleet, ML, and Security (Security for AI
  requires Kibana 9.6+); a Platinum, Enterprise, or trial license (or Serverless);
  manage_ml; and the elastic CLI ≥ 0.5.
---

# Security ML Integration Package Management

Install, check, or troubleshoot a security ML package. Supported packages: `beaconing` (Network Beaconing
Identification), `ded` (Data Exfiltration Detection), `dga` (Domain Generation Algorithm Detection), `lmd` (Lateral
Movement Detection), `pad` (Privileged Access Detection), `problemchild` (Living off the Land Attack Detection),
`security_ai` (Security for AI, technical preview).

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

Package source patterns, shared template fields, and ingest-pipeline wiring live in
[package capabilities](references/package-capabilities.md).

## Process

1. **Classify the request.** Status, README, or install. Status and README stay read-only — do not install, start
   transforms, deploy jobs, or enable rules. After identifying the package, branch: status uses
   `GET kbn:/api/fleet/epm/packages/{package}` only (title, version, status); README adds
   `GET kbn:/api/fleet/epm/packages/{package}/{version}/docs/README.md` and returns that document; install continues.

2. **Identify the package.** Map the user's words to one of the seven package names above. `security_ai` is a technical
   preview. If the name is ambiguous, ask before calling any API. Load that package's row from
   [package capabilities](references/package-capabilities.md) — omit fields that are empty for that package. For
   `security_ai`, also load the datasets table. Each dataset has its own template and pipeline. Rollover targets are the
   data streams that already match that dataset's source pattern.

3. **Gather environment state before any mutation.** Install only. `GET /_license` first — continue only for `platinum`,
   `enterprise`, `trial`, or Serverless. If `GET /_ml/info` returns 403, report missing `manage_ml` and stop. Then
   collect:
   - Package: `GET kbn:/api/fleet/epm/packages/{package}` for name, title, version, and `status`.
   - Kibana version (`security_ai` only): `GET kbn:/api/status`. Continue only when `version.number` is 9.6.0 or newer.
     If it is older, report that Security for AI requires Kibana 9.6+ and stop before any write.
   - Source data: `POST /{source_patterns}/_search` with `size: 0` and `track_total_hits: true`. For `security_ai`,
     count hits on each dataset pattern. If every pattern has zero hits, warn that jobs will not produce useful
     anomalies. Also warn when `logs-aws_bedrock.invocation-*` has zero hits, because anomaly jobs read only that
     pattern, and ask whether to deploy the anomaly jobs.
   - Shared template (DGA, PAD, ProblemChild only): `GET /_component_template/{name}`. Exists → plan a merge of the
     fields in the reference. 404 → plan a create with only those fields.
   - Ingest pipeline (`dga`, `pad`, `problemchild`, and each `security_ai` dataset): `GET /_ingest/pipeline/{name}` and
     plan the reuse, replace, or append result from
     [ingest-pipeline wiring](references/package-capabilities.md#ingest-pipeline-wiring).
   - Security for AI templates and pipelines: for each dataset, `GET /_component_template/logs-<dataset>@custom` and
     apply the pipeline rule above to `logs-<dataset>@custom`. Template exists → plan a deep-merge of `security_ai`. 404
     → plan a create that contains only those fields. Do not edit the `@package` template. Then
     `GET /_data_stream/{source_pattern}` and record each data stream name. No match → plan to skip rollover for that
     dataset. Do not assume a `-default` stream exists.
   - Security for AI completion endpoint: `GET /_inference/completion/_all`. Record whether
     `.google-gemini-3.8-flash-completion` exists.
   - Transforms: `GET /_transform/{pattern}` (skip if the package has no transform pattern). Record each `id`,
     `dest.index`, and the `.all` alias (`dest.aliases` where `move_on_creation` is false).
   - Data views: `GET kbn:/api/data_views` and check whether the package's data-view pattern already exists.
   - ML capacity: `GET /_ml/info` (total memory) and `GET /_ml/anomaly_detectors/_all/_stats` (sum memory of **opened**
     jobs). `GET kbn:/internal/ml/modules/get_module/{module_id}` for job count and per-job memory. If jobs do not fit,
     say so and suggest prioritizing job groups — do not deploy anyway without the user accepting the risk.
   - Rules: `GET kbn:/api/detection_engine/rules/prepackaged/_status` and
     `POST kbn:/internal/detection_engine/prebuilt_rules/installation/_review` filtered by the package detection tag.

4. **Present a plan and wait for confirmation.** Show package identity and status, source-data hits (warn if all zero),
   template/pipeline merge-or-create, transform count and states, data-view presence, ML memory fit, and rule count. For
   `security_ai`, also say the package is a technical preview, list per-dataset hit counts, name the data streams that
   will be rolled over, and say whether the two COMPLETION rules will stay disabled. **Do not call any write API until
   the user confirms.** If they decline, stop.

5. **Install the Fleet package, then apply shared mappings.** After confirmation:
   - `POST kbn:/api/fleet/epm/packages/{package}` to install assets (transforms may be deferred until started).
   - If the package uses a component template: `PUT /_component_template/{name}` with the merged or new body. Then
     `POST /{data_stream}/_rollover` on the rollover target so new indices pick up mappings.
   - If the package uses an ingest pipeline: `PUT /_ingest/pipeline/{name}` with the result from the ingest-pipeline
     wiring section.

   Skip template, pipeline, and rollover when the package row has no values for them (beaconing, ded, lmd).

   For `security_ai`, prepare the template and pipeline for every dataset, then roll over only the data streams found in
   pre-flight. Deep-merge `security_ai` into existing `properties`. `POST /{name}/_rollover` once per returned data
   stream name, including streams whose namespace is not `default`. When `GET /_data_stream/{source_pattern}` matched
   nothing, skip rollover for that dataset and say so. A missing `-default` stream is not an error. After the Fleet
   POST, `GET /_ml/trained_models/{model_id}` for each model id in the reference. A missing model does not roll back the
   install. Report that `security_ai` enrichment will omit that detector.

6. **Start transforms and create destination aliases.** Skip transform stop, reset, start, alias, and schedule steps
   when the package has no transform pattern (`dga`, `problemchild`, `security_ai`). Still create a missing package data
   view when that cell has a value. When a transform pattern is present, Fleet's first checkpoint often skips `.all`
   aliases. After install, `GET /_transform/{pattern}` again if IDs were missing. Reset only if the transform is new,
   never started, failed, or the user asked to rebuild: `POST /_transform/{id}/_stop`, `POST /_transform/{id}/_reset`,
   `POST /_transform/{id}/_update` with the existing description, `POST /_transform/{id}/_start`,
   `POST /_transform/{id}/_schedule_now`. If already `started` with `checkpointing.last.checkpoint >= 1`, skip reset;
   restamp via the existing description and ensure `.all` aliases exist. Then `POST /_aliases` to add the `.all` alias
   (and `.latest` if the dest defines it) on `dest.index`. If a data-view pattern is missing,
   `POST kbn:/api/data_views/data_view`. Also ensure a hidden `.ml-anomalies-shared` data view exists
   (`POST kbn:/api/data_views/data_view`) so package dashboards resolve.

7. **Confirm the first transform checkpoint before ML.** If step 6 skipped transforms, skip this step and continue to
   jobs. Otherwise call `GET /_transform/{pattern}/_stats`. Proceed only when each transform is `started` and
   `checkpointing.last.checkpoint >= 1`; do not use `documents_processed` as a substitute. Zero documents with a
   completed checkpoint is acceptable when source patterns are empty — destination aliases still let datafeeds start.
   Otherwise tell the user transforms must finish processing and **wait for confirmation** before the next step. Never
   set up the ML module against missing dest indices.

8. **Deploy ML jobs, then detection rules.** After transforms are confirmed (or skipped):
   - `POST kbn:/internal/ml/modules/setup/{module_id}` with `startDatafeed: true` and `indexPatternName` set to the
     package data-view pattern, or source patterns when that cell is empty. **Do not put spaces after commas** in
     `indexPatternName` — the setup API splits on commas without trimming. Correct:
     `logs-*,ml_okta_multiple_user_sessions_pad.all,ml_windows_privilege_type_pad.all`. For `security_ai`,
     `indexPatternName` is `logs-aws_bedrock.invocation-*`. Do not pass the OpenAI patterns. If Bedrock had zero hits
     and the user declined job setup, skip module setup and do not enable the three Bedrock anomaly rules.
   - Initialize the detection engine if needed (`POST kbn:/api/detection_engine/index`), install the prebuilt rules
     package (`POST kbn:/api/fleet/epm/packages/security_detection_engine`), review the package-tagged rules, then call
     `POST kbn:/internal/detection_engine/prebuilt_rules/installation/_perform` with
     `{"mode":"SPECIFIC_RULES","rules":[{"rule_id":"<rule_id>","version":<version>}]}` (one entry per reviewed rule).
     Enable the package's ML rules with `POST kbn:/api/detection_engine/rules/_bulk_action` (`disable` then `enable` on
     immutable ML rules tagged with the package detection tag so API keys are stamped with the calling user).
   - For `security_ai`, enable High Confidence Prompt Injection in a GenAI User Message and High Confidence Malicious
     GenAI Assistant Response with no query edit when `.google-gemini-3.8-flash-completion` is in
     `GET /_inference/completion/_all`. When it is absent, tell the user that endpoint is unavailable, list the
     completion endpoint ids that were returned, and ask which one to use. Do not patch or enable either rule before
     they approve an id from that list. After approval, `PATCH kbn:/api/detection_engine/rules` on each installed rule
     so the `COMPLETION` `inference_id` is the approved id. Then `GET kbn:/api/detection_engine/rules` and enable that
     rule only when the saved query contains the approved id and no longer contains
     `.google-gemini-3.8-flash-completion`. If they decline, the chosen id was not in the list, or the patch is rejected
     because the license cannot edit prebuilt rules, leave both original rules disabled. Do not create a duplicate.
     Enable the other package rules that are in scope.

9. **Report created versus skipped.** Package version and asset count; template/pipeline/rollover created, updated, or
   skipped; transforms started; data views created or already present; ML jobs and datafeeds started (and any that
   failed, with the mapping or index reason); rules installed and enabled. For `security_ai`, also report each model id
   as present or missing, and name any COMPLETION rules left disabled.

## Examples

See [worked install examples for PAD and Security for AI](references/install-examples.md) for full walkthroughs with
shared templates, ingest pipelines, and per-dataset rollover.

### Install beaconing (no template or pipeline)

User: "Set up beaconing"

1. Gather state. Omit template, pipeline, and rollover — the beaconing row has none.
2. Present a shorter plan (package, one transform, data view, jobs, rules). Wait for confirm.
3. Install the package, start the transform, create `ml_beaconing*` if missing, confirm checkpoint, set up
   `beaconing-ml`, enable rules tagged `Use Case: Network Beaconing Identification`.

### Status only

User: "Is beaconing installed?"

1. `GET kbn:/api/fleet/epm/packages/beaconing` only.
2. Report title, version, and status. A README request also fetches and returns the docs README. Do not install or start
   anything.

## Guidelines

- Gather environment state before every install. Do not skip the pre-flight reads.
- Stay read-only on status and README questions.
- Wait for explicit confirmation before any write. Check license before the Fleet POST.
- Pause after transforms until `checkpointing.last.checkpoint >= 1` (0 docs is acceptable when source patterns are
  empty). Skip transform and package data-view steps when those capability cells are empty.
- Never overwrite a shared `@custom` template. PAD and ProblemChild share `logs-endpoint.events.process@custom` — merge
  fields.
- Put no spaces after commas in ML `indexPatternName`.
- Cite Fleet package APIs as `kbn:/api/fleet/...`. Do not use a `fleet:` prefix.
- Restamp a Fleet transform by setting `--description` to the existing text, then start. Do not use `--body '{}'`.
- On serverless, `GET /_ml/info` may return 410. Continue with opened-job stats from
  `GET /_ml/anomaly_detectors/_all/_stats`; do not abort the install.
- Anomaly jobs for `security_ai` use only `logs-aws_bedrock.invocation-*`. Skip transforms for that package.
