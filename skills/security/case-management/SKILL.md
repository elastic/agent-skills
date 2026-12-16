---
name: security-case-management
description: >
  Create, search, update, delete, and manage SOC cases via the Kibana Cases API. Use
  when tracking incidents, linking alerts to cases, adding investigation notes, or
  managing triage output.
compatibility: >
  Requires an `elastic` CLI version later than 0.8.0, configured for the target Kibana.
metadata:
  author: elastic
  version: 0.3.0
---

# Case Management

Manage SOC cases through the Kibana Cases API. All cases are scoped to `securitySolution` — this skill operates
exclusively within Elastic Security. Cases appear in Kibana Security and can be assigned to analysts, linked to alerts,
and pushed to external incident management systems via connectors.

## Prerequisites

Case operations run through the [`elastic` CLI](https://github.com/elastic/cli#configuration), version later than 0.8.0.
Before the first command, run:

```bash
elastic status --json
```

If `services.kibana.ok` is not `true`, stop and ask the user to fix the CLI context.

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

Array flags such as `--tags` take a JSON array (`'["a","b"]'`). A plain string becomes a single tag, so `'a,b'` is one
tag called `a,b`.

Inside JSON values, write a line break as `\n`. A raw line break inside a JSON string fails to parse.

## Common multi-step workflows

| Task                        | Command                                                                                 |
| --------------------------- | --------------------------------------------------------------------------------------- |
| **Create a case**           | `elastic kb cases create-case` (title, description, tags, severity)                     |
| **Find cases for a host**   | `elastic kb cases find-cases --owner securitySolution --tags "agent_id:<id>"`           |
| **Find cases for an alert** | `elastic kb cases get-cases-by-alert --alert-id <id> --owner securitySolution`          |
| **Attach alerts to a case** | `elastic kb cases add-case-comment` with a `type: alert` body (rule id and name needed) |
| **Add investigation notes** | `elastic kb cases add-case-comment` with a `type: user` body                            |
| **List recent open cases**  | `elastic kb cases find-cases --owner securitySolution --status open --per-page <n>`     |
| **Delete cases**            | `elastic kb cases delete-case --ids '["<case_id>"]' --yes`, after the user confirms     |
| **Update case**             | `elastic kb cases get-case`, then `elastic kb cases update-case` with its `version`     |

**Finding cases for a host:** Use `find-cases --search "<hostname>"` to search by hostname across title, description,
and comments. Alternatively use `find-cases --tags "agent_id:<agent_id>"` if the agent ID is known. Always add
`--status open` to filter to active cases only. Report the exact `total` count and each case title verbatim from the API
response.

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
elastic kb cases find-cases --owner securitySolution --sort-field createdAt --sort-order desc \
  --tags "agent_id:550888e5-357d-4bc1-a154-486eb7b4e076"
elastic kb cases find-cases --owner securitySolution --sort-field createdAt --sort-order desc \
  --search "DLL sideloading" --status open
elastic kb cases find-cases --owner securitySolution --sort-field createdAt --sort-order desc \
  --status open --per-page 10
elastic kb cases get-case --case-id <case_id>
elastic kb cases get-cases-by-alert --alert-id <alert_doc_id> --owner securitySolution
```

Always pass `--owner securitySolution` and sort newest first. `find-cases` also takes `--severity` and `--page`. It
returns 20 cases per page by default, up to 100 with `--per-page`. Tags in one `--tags` array match cases with any of
them.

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

### Delete

Get each case first and show the user its title and ID. Delete only after the user confirms those exact cases. `--ids`
takes a JSON array, and `--yes` is required because the command can't prompt for confirmation in an agent session.
Deleting a case also deletes its comments and alert attachments, and it can't be undone.

```bash
elastic kb cases get-case --case-id <case_id>
elastic kb cases delete-case --ids '["<case_id>"]' --yes
```

Confirm with the user before creating, updating or deleting a case, adding a comment, or attaching alerts.

## Reporting list and find results

When reporting results from `find-cases`:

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

### `find-cases --search` on Serverless

The `--search` flag may return 500 errors on Kibana Serverless deployments. Filter with `--tags` instead, or browse
recent cases with `--status` and `--per-page`.

### `find-cases --tags` requires exact match

Tag searches are exact-match only. `--tags "agent_id:abc123"` works, but partial matches do not.

### Status values are distinct

`open`, `in-progress` and `closed` are separate statuses. When the user asks for open cases, do not count `in-progress`
cases as open.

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

- Confirm with the user before creating, updating or deleting a case, adding a comment, or attaching alerts.
- Run the `elastic status --json` check from [Prerequisites](#prerequisites) before the first command.
- Cases are scoped to `securitySolution` — this skill does not affect Observability or other Kibana case owners.
