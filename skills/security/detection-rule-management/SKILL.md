---
name: security-detection-rule-management
description: >
  Create, tune, and manage Elastic Security detection rules (SIEM and Endpoint). Use
  for false positives, exceptions, new coverage, noisy rules, or rule management via
  Kibana API.
compatibility: >
  Requires the `elastic` CLI configured for the target cluster. The GitHub rule fetch
  needs Node.js 22+.
metadata:
  author: elastic
  version: 0.3.0
---

# Detection Rule Management

Create new detection rules for emerging threats and coverage gaps, and tune existing rules to reduce false positives.
Rule and exception operations go through the `elastic` CLI (`elastic kb security-detections-api`,
`security-exceptions-api` and `security-endpoint-exceptions-api`).

## Execution rules

- Start executing tools immediately — do not read SKILL.md, browse the workspace, or list files first.
- Report tool output faithfully. Copy rule IDs, names, alert counts, exception IDs, and error messages exactly as
  returned by the API. Do not abbreviate rule UUIDs, invent rule names, or round alert counts.
- When a tool returns an error (rule not found, API failure), report the exact error — do not guess at alternatives.

## Prerequisites

Everything runs through the [`elastic` CLI](https://github.com/elastic/cli#configuration). Check it points at the
intended cluster with `elastic status`. The CLI has no space option. To work in a Kibana space other than default, use a
context whose Kibana URL ends in `/s/<space_id>`.

Paths in this skill (`scripts/`, `references/`) are relative to the skill's directory. Run the `node scripts/...`
command from there. It needs Node.js 22+. `fetch-endpoint-rule-from-github.js` works without `GITHUB_TOKEN`, but set it
if you can: without a token the script walks the repo through the unauthenticated GitHub API, which can take over two
minutes.

Array flags take a JSON array (`'["a","b"]'`). A plain string becomes a one-item array. The inline JSON examples use
POSIX shell quoting. In other shells, put the request body in a JSON file and pass `--input-file <path>` instead of the
flags.

Delete commands need `--yes` when the CLI runs without a terminal, which is how agents run it. Without `--yes` they fail
with `Pass --yes to confirm this destructive action.` Only add `--yes` after the user has confirmed the delete.

## Common multi-step workflows

| Task                                | Commands (in order)                                                                                      |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------- |
| **Tune noisy SIEM rule**            | noisy rules query → `find-rules` → `elastic es esql query` (investigate FPs) → `patch-rule` or exception |
| **Add endpoint behavior exception** | `node scripts/fetch-endpoint-rule-from-github.js` → `create-endpoint-list-item` (scoped to `rule.id`)    |
| **Create new detection rule**       | `elastic es esql query` or `elastic es eql search` (test against data) → `create-rule`                   |
| **Investigate rule alert volume**   | `read-rule` → `elastic es esql query` (query the alerts index)                                           |

For endpoint behavior rules, always fetch the rule definition first to understand query logic and existing exclusions
before adding an exception. For SIEM rules, always investigate alert patterns before tuning.

## Workflow: Tune a rule for false positives

### Steps 1–2: Identify noisy rules and analyze false positives

Find the noisiest rules by alert volume over the last 7 days (top 20, with each rule's UUID, severity and number of
distinct agents):

```bash
elastic es search --index '.alerts-security.alerts-*' --size 0 \
  --query '{"range":{"@timestamp":{"gte":"now-7d"}}}' \
  --aggregations '{"by_rule":{"terms":{"field":"kibana.alert.rule.name","size":20},"aggs":{
    "rule_id":{"terms":{"field":"kibana.alert.rule.uuid","size":1}},
    "severity":{"terms":{"field":"kibana.alert.severity","size":1}},
    "unique_agents":{"cardinality":{"field":"agent.id"}}}}}'
```

Report each `by_rule` bucket's `key` (rule name), `doc_count` (alert count), `rule_id` and `severity` (first bucket key)
and `unique_agents.value`. Then find the rule, get its definition and look at its recent alerts:

```bash
elastic kb security-detections-api find-rules --filter 'alert.attributes.name:*Suspicious*' --per-page 20
elastic kb security-detections-api read-rule --id <rule_uuid>
elastic es esql query --format tsv --query 'FROM .alerts-security.alerts-*
  | WHERE kibana.alert.rule.name == "<rule_name>" AND @timestamp >= NOW() - 7 days
  | SORT @timestamp DESC | LIMIT 100'
```

Look for patterns: same process/user/host → exception candidate; broad pattern → tighten query; legitimate software →
exception; too broad → rewrite or adjust threshold.

### Step 3: Choose a tuning strategy

**In order of preference:**

1. **Add exception** — Best for specific known-good processes, users, or hosts. Does not modify the rule query. Use when
   the rule is correct in general but fires on known-legitimate activity.

2. **Tighten the query** — Patch the rule's query to exclude the FP pattern. Best when the false positives stem from the
   query being too broad.

3. **Adjust threshold / alert suppression** — For threshold rules, increase the threshold value. For any rule type,
   enable alert suppression to reduce duplicate alerts on the same entity.

4. **Reduce risk score / severity** — Downgrade the rule's priority if it generates many low-value alerts but still has
   some detection value.

5. **Disable the rule** — Last resort. Only if the rule provides no value or is completely redundant with another rule.

### Steps 4–5: Apply tuning, verify, and document

**Add exception** to the rule's default exception list (created if it doesn't exist yet). Each entry has a `field`,
`type` and `operator`; see [Exception entry format](#exception-entry-format):

```bash
elastic kb security-exceptions-api create-rule-exception-list-items --id <rule_uuid> --items '[{
  "type": "simple", "name": "Exclude SCCM", "description": "FP: SCCM deployment",
  "tags": ["tuning:fp", "source:soc"], "comments": [{"comment": "FP: SCCM deployment"}],
  "entries": [
    {"field": "process.executable", "type": "match", "operator": "included", "value": "C:\\Program Files\\SCCM\\CcmExec.exe"},
    {"field": "process.parent.name", "type": "match", "operator": "included", "value": "CcmExec.exe"}
  ]}]'
```

**Patch query, threshold, severity, or disable.** `patch-rule` takes the rule `id` and only the fields to change:

```bash
elastic kb security-detections-api patch-rule --body '{"id":"<rule_uuid>","query":"process.name:powershell.exe AND NOT process.parent.name:CcmExec.exe"}'
elastic kb security-detections-api patch-rule --body '{"id":"<rule_uuid>","max_signals":50}'
elastic kb security-detections-api patch-rule --body '{"id":"<rule_uuid>","severity":"low","risk_score":21}'
elastic kb security-detections-api patch-rule --body '{"id":"<rule_uuid>","enabled":false}'
```

Test a new query against data before patching it in (see Step 3 below).

Confirm with the user before any write: creating, patching, enabling, disabling or deleting a rule, or adding an
exception.

Verify with `elastic kb security-detections-api read-rule --id <rule_uuid>`. Update triage cases with the
**security-case-management** skill.

---

## Workflow: Create new detection rule

### Steps 1–2: Define the threat, data sources, and fields

Specify MITRE ATT&CK technique(s), required data sources (Endpoint, Network, Cloud), and malicious vs legitimate
behavior. Common indexes: `logs-endpoint.events.process-*`, `logs-endpoint.events.network-*`,
`.alerts-security.alerts-*`, `logs-windows.*`, `logs-aws.*`. Key fields: `process.name`, `process.command_line`,
`process.parent.name`, `destination.ip`, `winlog.event_id`, `event.action`. Check the data exists:

```bash
elastic es esql query --format tsv --query 'FROM logs-endpoint.events.process-*
  | WHERE process.name == "certutil.exe" AND @timestamp >= NOW() - 30 days
  | LIMIT 5'
```

### Step 3: Write and test the query

Rule types: `query` (KQL field matching), `eql` (event sequences), `esql` (aggregations), `threshold` (volume-based),
`threat_match` (IOC correlation), `new_terms` (first-seen). Before creating the rule, check the logic matches real
events. Write the same conditions in ES|QL (`LIKE` takes `*` wildcards like KQL does):

```bash
elastic es esql query --format tsv --query 'FROM logs-endpoint.events.process-*
  | WHERE process.name == "certutil.exe"
    AND (process.command_line LIKE "*urlcache*" OR process.command_line LIKE "*decode*")
    AND @timestamp >= NOW() - 30 days
  | LIMIT 20'
```

**Run the rule's own query before creating or patching a rule.** `create-rule` and `patch-rule` don't check query
syntax, so a broken query only fails when the rule runs. Elasticsearch rejects an invalid query with a 400 error. For
`esql` rules, run the query with `elastic es esql query` as above. For `eql` rules, run it against the rule's indices:

```bash
elastic es eql search --index 'logs-endpoint.events.*' --size 1 \
  --query 'sequence by host.id [process where process.name == "certutil.exe"] [network where true]'
```

Elasticsearch has no endpoint that parses KQL. For `query` rules, test the logic as ES|QL as above, and check the KQL
for the mistakes below.

Common KQL syntax mistakes:

- **Escaped forward-slashes** — KQL wildcards use plain text. Write `*/IM chrome.exe*`, not `*\/IM chrome.exe*`.
- **Mismatched parentheses** — every `(` must have a matching `)`.
- **Unbalanced quotes** — every `"` must be paired.
- **Duplicate operators** — `AND AND` or `OR OR` is always an error.

### Step 4: Create the rule

Create rules disabled, then enable them with `patch-rule` once the user has reviewed them:

```bash
elastic kb security-detections-api create-rule --body '{
  "name": "Certutil URL Download or Decode",
  "description": "Detects certutil.exe used to download files or decode Base64 payloads, a common LOLBin technique.",
  "type": "query", "language": "kuery",
  "query": "process.name:certutil.exe AND process.command_line:(*urlcache* OR *decode*)",
  "index": ["logs-endpoint.events.process-*"],
  "severity": "medium", "risk_score": 47,
  "tags": ["OS:Windows", "Tactic:Defense Evasion", "Tactic:Command and Control"],
  "false_positives": ["IT administrators using certutil for legitimate certificate operations"],
  "references": ["https://attack.mitre.org/techniques/T1140/"],
  "interval": "5m", "enabled": false
}'
```

For complex rules (EQL sequences, MITRE mappings in `threat`, alert suppression), put the full rule definition in a JSON
file and pass `--input-file rule_definition.json`. See
[references/detection-api-reference.md](references/detection-api-reference.md) for the schema.

### Step 5: Monitor and iterate

Monitor alert volume with the noisy rules query from Steps 1–2 (for example `now-3d`, top 10) and tune false positives
as needed.

---

## Workflow: Endpoint behavior rules tuning

Tune **Elastic Endpoint behavior rules** by adding **Endpoint exceptions** scoped to specific rules. Endpoint exceptions
live in **Security → Exceptions → Endpoint Security Exception List**, not under individual SIEM rules.

**Key principles:** Always fetch the rule definition from protections-artifacts first. Always scope exceptions to the
rule (`rule.id` or `rule.name`). Use full paths over process names. Run the mandatory entity cross-check (Step 4b)
before any exception. Simulate impact (Step 5b) and aim for ≥60% noise reduction.

**Tools:** `node scripts/fetch-endpoint-rule-from-github.js` (get rule TOML by id),
`elastic kb security-endpoint-exceptions-api create-endpoint-list-item` (add to the Endpoint Exception List; `rule.id`
or `rule.name` entry required), and the Checklist section of
[references/endpoint-rule-exclusion-best-practices.md](references/endpoint-rule-exclusion-best-practices.md).

For the full step-by-step workflow (Steps 1–6), queries, and simulation templates, see
[references/endpoint-behavior-tuning-workflow.md](references/endpoint-behavior-tuning-workflow.md). For exclusion best
practices, see
[references/endpoint-rule-exclusion-best-practices.md](references/endpoint-rule-exclusion-best-practices.md).

---

## Tool reference

### `elastic` CLI commands

| Task                         | Command                                                                           |
| ---------------------------- | --------------------------------------------------------------------------------- |
| Find rules (KQL filter)      | `elastic kb security-detections-api find-rules --filter '<kql>'`                  |
| Get a rule                   | `elastic kb security-detections-api read-rule --id <uuid>` or `--rule-id <id>`    |
| Create a rule                | `elastic kb security-detections-api create-rule --body '<json>'`                  |
| Patch, enable or disable     | `elastic kb security-detections-api patch-rule --body '{"id":"<uuid>",...}'`      |
| Delete a rule                | `elastic kb security-detections-api delete-rule --id <uuid> --yes`                |
| Export rules as NDJSON       | `elastic kb security-detections-api export-rules --body '{"objects":[...]}'`      |
| Bulk edit (tags, index, ...) | `elastic kb security-detections-api perform-rules-bulk-action --action edit`      |
| Add a rule exception         | `elastic kb security-exceptions-api create-rule-exception-list-items`             |
| List exception items         | See [Listing exception items](#listing-exception-items)                           |
| Get one exception item       | `elastic kb security-exceptions-api read-exception-list-item --item-id <item_id>` |
| Create a shared list         | `elastic kb security-exceptions-api create-shared-exception-list`                 |
| Add an endpoint exception    | `elastic kb security-endpoint-exceptions-api create-endpoint-list-item`           |
| Remove an endpoint exception | `elastic kb security-endpoint-exceptions-api delete-endpoint-list-item --yes`     |

`perform-rules-bulk-action` only accepts `--action edit` in the current CLI release. To enable, disable or delete
several rules, run `patch-rule` or `delete-rule` once per rule.

### Listing exception items

`find-exception-list-items --list-id` returns no items in the current CLI release (0.7.0), because the CLI sends the
list ID as a JSON array string. Pass the list ID as a plain string on stdin and skip input validation instead. A rule's
default list ID is the `list_id` in `exceptions_list` from `read-rule`, or in the response from
`create-rule-exception-list-items`:

```bash
echo '{"list_id":"<list_id>","namespace_type":"single"}' \
  | elastic kb security-exceptions-api find-exception-list-items --input-file /dev/stdin --no-validate
```

For endpoint exceptions, use `"list_id":"endpoint_list","namespace_type":"agnostic"`.

### Scripts

| Script                                       | Purpose                                         |
| -------------------------------------------- | ----------------------------------------------- |
| `scripts/fetch-endpoint-rule-from-github.js` | Get an endpoint behavior rule's TOML by rule id |

### Exception entry format

Each entry is a JSON object with `field`, `type`, `operator` (`included` or `excluded`) and usually `value`:

| Meaning          | `type`      | `operator` | `value`          |
| ---------------- | ----------- | ---------- | ---------------- |
| `is`             | `match`     | `included` | string           |
| `is not`         | `match`     | `excluded` | string           |
| `is one of`      | `match_any` | `included` | array of strings |
| `is not one of`  | `match_any` | `excluded` | array of strings |
| `exists`         | `exists`    | `included` | —                |
| `does not exist` | `exists`    | `excluded` | —                |
| `matches`        | `wildcard`  | `included` | string with `*`  |
| `does not match` | `wildcard`  | `excluded` | string with `*`  |

Example: `{"field":"file.path","type":"wildcard","operator":"included","value":"C:\\Program Files\\*"}`. Inside JSON,
write each Windows backslash as `\\`.

Rule exception items accept `comments` (`[{"comment":"..."}]`). Endpoint exception items reject them with a 400, so put
the reason in `--description` instead.

## Additional resources

- For full API schema details, see [references/detection-api-reference.md](references/detection-api-reference.md)
- For **endpoint behavior** tuning: [references/endpoint-exceptions-guide.md](references/endpoint-exceptions-guide.md),
  [references/endpoint-rule-exclusion-best-practices.md](references/endpoint-rule-exclusion-best-practices.md)
- For alert investigation during tuning, use the **security-alert-triage** skill
- For documenting tuning actions in cases, use the **security-case-management** skill

## Examples

- "Find the noisiest detection rules from the last 7 days and help me tune one"
- "Add an exception to exclude SCCM from the suspicious PowerShell rule"
- "Create a new detection rule for certutil URL download or decode"

## Guidelines

- **Report only tool output.** When summarizing results, quote or paraphrase only what the tools returned. Do not invent
  IDs, hostnames, IPs, scores, process trees, or other details not present in the tool response.
- **Preserve identifiers from the request.** If the user provides specific hostnames, agent IDs, case IDs, or other
  values, use those exact values in tool calls and responses — do not substitute different identifiers.
- **Confirm actions concisely.** After executing a tool, confirm what was done using the tool's return data. Do not
  fabricate internal IDs, metadata, or status details unless they appear in the tool response.
- **Distinguish facts from inference.** If you draw conclusions beyond what the tools returned (e.g., suggesting a MITRE
  technique based on observed behavior), clearly label those as your assessment rather than presenting them as tool
  output.
- **Start executing tools immediately.** Do not read SKILL.md, browse directories, or list files before acting.
- **Report tool output verbatim.** Copy rule IDs, names, alert counts, and error messages exactly as returned. Do not
  abbreviate UUIDs or round numbers.

## Production use

- Confirm with the user before every write: creating, patching, enabling, disabling or deleting rules, and adding or
  removing exceptions. The CLI doesn't ask for confirmation on any write except deletes, and those fail without `--yes`.
- **Endpoint exceptions suppress detections globally.** Always scope exceptions to a specific rule using `rule.id` or
  `rule.name` in the entries. A broad, unscoped exception can silently reduce detection coverage.
- Run `elastic status` to check the CLI context points to the intended cluster before running anything.
