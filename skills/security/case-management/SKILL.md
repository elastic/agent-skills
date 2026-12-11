---
name: security-case-management
description: >
  Create, search, update, and manage SOC cases via the Kibana Cases API. Use when
  tracking incidents, linking alerts to cases, adding investigation notes, or managing
  triage output.
compatibility: >
  Requires the `elastic` CLI configured for the target Kibana. Searching and listing
  cases also needs Node.js 22+ and the KIBANA_URL plus KIBANA_API_KEY or KIBANA_USERNAME/KIBANA_PASSWORD
  environment variables.
metadata:
  author: elastic
  version: 0.2.0
---

# Case Management

Manage SOC cases through the Kibana Cases API. All cases are scoped to `securitySolution` — this skill operates
exclusively within Elastic Security. Cases appear in Kibana Security and can be assigned to analysts, linked to alerts,
and pushed to external incident management systems via connectors.

## Prerequisites

Case operations run through the [`elastic` CLI](https://github.com/elastic/cli#configuration). Before the first command,
run both of these and compare:

```bash
elastic status --json
node <skill-dir>/scripts/case-manager.js target
```

- `services.kibana.ok` is `true`.
- `services.kibana.url` equals the `url` that `target` prints. That URL comes from `KIBANA_URL`, read from the
  environment or `.env`, plus `/s/<space_id>` for a non-default `KIBANA_SPACE_ID`. Ignore a trailing `/` or a `:443`
  port.

If either check fails, stop and ask the user to fix the CLI context or the variables. Otherwise search and writes can
hit different clusters or spaces. If `target` reports `No Kibana connection configured`, see below.

Searching and listing cases runs `scripts/case-manager.js`, because CLI 0.7.0 drops the query parameters of
`elastic kb cases find-cases`, so it takes no filters. `scripts/` is relative to this skill's directory. Stay in the
user's working directory and call the script by its full path (`node <skill-dir>/scripts/case-manager.js ...`) so a
`.env` there is found. Set the environment variables, or put them in a `.env` file in the user's working directory:

```bash
export KIBANA_URL="https://your-cluster.kb.cloud.example.com:443"
export KIBANA_API_KEY="your-kibana-api-key"
```

If the script reports `No Kibana connection configured`, ask the user to set these variables. Do not use
`elastic kb cases find-cases` instead: it returns only the first 20 cases with no filters, so totals and matches are
wrong once a cluster has more cases.

## When to use

- Creating a case after alert triage (classification, IOCs, findings)
- Searching for existing cases to correlate related alerts
- Adding investigation comments or attaching alerts to an existing case
- Updating case status or severity
- Listing recent cases for review

## When NOT to use

- Do not use this skill for Observability or Elasticsearch cases — it hardcodes `owner: securitySolution`
- Do not use for cases outside the Security solution space

## Execution rules

- Start executing tools immediately — do not read SKILL.md, browse the workspace, or list files first.
- Report tool output faithfully. Copy case IDs, titles, tags, severities, and counts exactly as returned by the API. Do
  not abbreviate case IDs, truncate titles, invent details, or round numbers.
- When the API returns zero results, state that explicitly — do not guess at possible results.
- When listing or finding cases, report the **exact total count** from the API response and present each case with its
  verbatim title, severity, and status.

## Quick start

All output is JSON. Call the commands directly — do not read the skill file or explore the workspace first. Every case
this skill creates uses `owner: securitySolution`.

For `elastic kb cases` commands, array flags such as `--tags` take a JSON array (`'["a","b"]'`). A plain string becomes
a single tag, so `'a,b'` creates one tag called `a,b`. `case-manager.js find` is different: list several tags as
separate arguments (`--tags a b`).

Inside JSON values, write a line break as `\n`. A raw line break inside a JSON string fails to parse.

## Common multi-step workflows

| Task                        | Command                                                                                 |
| --------------------------- | --------------------------------------------------------------------------------------- |
| **Create a case**           | `elastic kb cases create-case` (title, description, tags, severity)                     |
| **Find cases for a host**   | `node <skill-dir>/scripts/case-manager.js find --tags "agent_id:<id>"`                  |
| **Find cases for an alert** | `elastic kb cases get-cases-by-alert --alert-id <id> --owner securitySolution`          |
| **Attach alerts to a case** | `elastic kb cases add-case-comment` with a `type: alert` body (rule id and name needed) |
| **Add investigation notes** | `elastic kb cases add-case-comment` with a `type: user` body                            |
| **List recent open cases**  | `node <skill-dir>/scripts/case-manager.js list --status open --per-page <n>`            |
| **Update case**             | `elastic kb cases get-case`, then `elastic kb cases update-case` with its `version`     |

**Finding cases for a host:** Use `find --search "<hostname>"` to search by hostname across title, description, and
comments. Alternatively use `find --tags "agent_id:<agent_id>"` if the agent ID is known. Always add `--status open` to
filter to active cases only. Report the exact `total` count and each case title verbatim from the API response.

### Create

`syncAlerts` keeps alert status in step with case status. Set it to `false` if you don't want that. To assign the case,
add `--assignees '[{"uid":"<user_profile_uid>"}]'`.

```bash
elastic kb cases create-case --owner securitySolution \
  --title "Malicious DLL sideloading on host1" \
  --description "Crypto clipper malware detected via DLL sideloading..." \
  --tags '["classification:malicious","confidence:88","mitre:T1574.002"]' \
  --severity critical \
  --connector '{"id":"none","name":"none","type":".none","fields":null}' \
  --settings '{"syncAlerts":true}'
```

### Find, list, get

```bash
node <skill-dir>/scripts/case-manager.js find --tags "agent_id:550888e5-357d-4bc1-a154-486eb7b4e076"
node <skill-dir>/scripts/case-manager.js find --search "DLL sideloading" --status open
node <skill-dir>/scripts/case-manager.js list --status open --per-page 10
elastic kb cases get-case --case-id <case_id>
elastic kb cases get-cases-by-alert --alert-id <alert_doc_id> --owner securitySolution
```

`find` and `list` always filter to `owner: securitySolution`. `find` also takes `--severity` and `--page`.

### Attach alerts

The Kibana API requires the alert's rule `id` and `name`. Use `"unknown"` for both if you don't have them.

```bash
# One alert
elastic kb cases add-case-comment --case-id <case_id> --body '{"type":"alert","owner":"securitySolution",
  "alertId":"<alert_doc_id>","index":".ds-.alerts-security.alerts-default-2025.12.01-000013",
  "rule":{"id":"<rule_uuid>","name":"Malware Detection Alert"}}'

# Several alerts from the same rule in one call: alertId and index are arrays of the same length
elastic kb cases add-case-comment --case-id <case_id> --body '{"type":"alert","owner":"securitySolution",
  "alertId":["<id1>","<id2>"],"index":["<index1>","<index2>"],
  "rule":{"id":"<rule_uuid>","name":"Malware Detection Alert"}}'
```

Make one call per rule. If a call returns HTTP 429, wait about 10 seconds and retry it.

### Add a comment

```bash
elastic kb cases add-case-comment --case-id <case_id> \
  --body '{"type":"user","owner":"securitySolution","comment":"Process tree analysis shows..."}'
```

### Update

Get the case first: the update needs its current `version`, and `tags` replaces the whole list. To add tags, send the
existing tags plus the new ones. To change assignees, include `"assignees":[{"uid":"<user_profile_uid>"}]` in the case
object.

```bash
elastic kb cases get-case --case-id <case_id>
elastic kb cases update-case \
  --cases '[{"id":"<case_id>","version":"<version>","status":"closed","severity":"low"}]'
```

An update can return HTTP 500 or 409 when cases that share alerts change at the same time, because syncing the alert
status conflicts. The case update may still have applied. Run `get-case` again, and retry with the new `version` only if
the change is missing.

Confirm with the user before creating or updating a case, adding a comment, or attaching alerts.

## Reporting list and find results

When reporting results from `list` or `find`:

1. State the exact `total` count from the JSON response (e.g., "There are 12 open cases total").
2. Present each case as a compact one-line entry: `<title> | <severity> | <case_id_short> | <created_at>`. Copy the
   **exact title** verbatim from the `title` field — do not rephrase, abbreviate, or summarize.
3. If the user asked for N cases, present exactly N entries (or fewer if fewer exist). Do not add extra columns (alerts
   count, description, status) unless the user specifically requested them.
4. Do not add information beyond what the API returned. If a field is null or missing, omit it.
5. After presenting the results, stop. Do not add analysis, commentary, or observations about the cases.

## Tag conventions

Use structured tags for machine-searchable metadata:

| Tag pattern              | Example                             | Purpose                                          |
| ------------------------ | ----------------------------------- | ------------------------------------------------ |
| `classification:<value>` | `classification:malicious`          | Triage classification (benign/unknown/malicious) |
| `confidence:<score>`     | `confidence:85`                     | Confidence score 0-100                           |
| `mitre:<technique>`      | `mitre:T1574.002`                   | MITRE ATT&CK technique IDs                       |
| `agent_id:<id>`          | `agent_id:550888e5-...`             | Elastic agent ID for correlation                 |
| `rule:<name>`            | `rule:Malicious Behavior Detection` | Detection rule name                              |

## Case severity mapping

| Classification           | Kibana severity |
| ------------------------ | --------------- |
| benign (score 0-19)      | `low`           |
| unknown (score 20-60)    | `medium`        |
| malicious (score 61-80)  | `high`          |
| malicious (score 81-100) | `critical`      |

## Known limitations

### syncAlerts is security-only

The `syncAlerts` setting synchronizes case status with attached alert statuses. This feature is only available for
Security Solution cases. Set `"syncAlerts":false` in `--settings` when creating a case if alert sync is not needed.

### Rate limiting

The Kibana API enforces rate limits. Attach alerts from the same rule in one call, and if a call returns HTTP 429, wait
about 10 seconds before retrying.

### Kibana spaces

The `elastic` CLI works in the space of its context's Kibana URL. For a non-default space, that URL ends in
`/s/<space_id>` (see [elastic/cli#837](https://github.com/elastic/cli/issues/837) for a planned `--space-id` flag).
`scripts/case-manager.js` honours `KIBANA_SPACE_ID` and `--space <id>`. Keep both on the same space.

### `find --search` on Serverless

The `find --search` parameter may return 500 errors on Kibana Serverless deployments. Use `find --tags` for filtering
instead, or `list` to browse recent cases.

### `find --tags` requires exact match

Tag searches are exact-match only. `find --tags "agent_id:abc123"` works, but partial matches do not.

### Status values are distinct

`open`, `in-progress` and `closed` are separate statuses. When the user asks for open cases, do not count `in-progress`
cases as open.

### Deleting cases

This skill does not delete cases. CLI 0.7.0 drops the `ids` query parameter of `elastic kb cases delete-case`, so it
cannot target a specific case. Do not run it. Ask the user to delete cases in Kibana.

## Kibana Cases API reference

For detailed API endpoints, request/response formats, and examples, see
[references/kibana-cases-api.md](references/kibana-cases-api.md).

## Examples

- "Create a case for the phishing alert I triaged with severity high"
- "Search for open cases related to brute force attacks"
- "Add the investigation findings as a comment to case ID abc-123"

## Guidelines

- Report only tool output — do not invent IDs, hostnames, IPs, or details not present in the tool response.
- Preserve identifiers from the request — use exact values the user provides in tool calls and responses.
- Confirm actions concisely using the tool's return data.
- Distinguish facts from inference — label conclusions beyond tool output as your assessment.
- When presenting case lists or search results, copy the **exact title** from each case. Do not paraphrase, abbreviate,
  or summarize titles. Include the total count from the API `total` field.
- Start executing tools immediately. Do not read SKILL.md, browse directories, or list files before acting.

## Production use

- Confirm with the user before creating or updating a case, adding a comment, or attaching alerts.
- Run the `elastic status --json` check from [Prerequisites](#prerequisites) before the first command.
- Cases are scoped to `securitySolution` — this skill does not affect Observability or other Kibana case owners.

## Environment variables

These are only needed for `scripts/case-manager.js` (find and list).

| Variable          | Required | Description                                                      |
| ----------------- | -------- | ---------------------------------------------------------------- |
| `KIBANA_URL`      | Yes      | Kibana base URL (e.g., `https://my-kibana.kb.cloud.example.com`) |
| `KIBANA_API_KEY`  | Yes      | Kibana API key for authentication                                |
| `KIBANA_SPACE_ID` | No       | Kibana space to search (default: `default`)                      |
