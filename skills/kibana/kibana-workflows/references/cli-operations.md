# CLI Operations

The HTTP-shorthand references in the body above bind to the `elastic` CLI commands below. Multi-line YAML and JSON
payloads are easier to pass via `--input-file <path>` than as inline flags.

**Workflows API (both paths).**

| HTTP API (shorthand)                                   | `elastic` CLI command                                                                        |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `DELETE kbn:/api/workflows/workflow/{id}?force=true`   | `elastic stack kb workflows delete-workflows-workflow-id --id '<id>' --force true`           |
| `GET kbn:/api/workflows/connectors`                    | `elastic stack kb workflows get-workflows-connectors`                                        |
| `GET kbn:/api/workflows/executions/{executionId}`      | `elastic stack kb workflows get-workflows-executions-executionid --execution-id '<id>'`      |
| `GET kbn:/api/workflows/executions/{executionId}/logs` | `elastic stack kb workflows get-workflows-executions-executionid-logs --execution-id '<id>'` |
| `GET kbn:/api/workflows/schema?loose=false`            | `elastic stack kb workflows get-workflows-schema --loose false`                              |
| `POST kbn:/api/workflows/step/test`                    | `elastic stack kb workflows post-workflows-step-test --input-file '<path>'`                  |
| `POST kbn:/api/workflows/test`                         | `elastic stack kb workflows post-workflows-test --input-file '<path>'`                       |
| `POST kbn:/api/workflows/workflow`                     | `elastic stack kb workflows post-workflows-workflow --input-file '<path>'`                   |
| `POST kbn:/api/workflows/workflow/{id}/run`            | `elastic stack kb workflows post-workflows-workflow-id-run --id '<id>' --inputs '<json>'`    |
| `PUT kbn:/api/workflows/workflow/{id}`                 | `elastic stack kb workflows put-workflows-workflow-id --id '<id>' --input-file '<path>'`     |

**Agent Builder tools (Discovery-tools path).**

Every tool below is invoked through the same execute endpoint. Pass `--input-file` a JSON file with
`{ "tool_id": "...", "tool_params": { ... } }`.

| HTTP API (shorthand)                                                     | `elastic` CLI command                                                                                                              |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `DELETE kbn:/api/agent_builder/conversations/{conversation_id}`          | `elastic stack kb agent-builder delete-agent-builder-conversations-conversation-id --conversation-id '<conversation_id>'`          |
| `GET kbn:/api/agent_builder/conversations/{conversation_id}/attachments` | `elastic stack kb agent-builder get-agent-builder-conversations-conversation-id-attachments --conversation-id '<conversation_id>'` |
| `GET kbn:/api/agent_builder/tools`                                       | `elastic stack kb agent-builder get-agent-builder-tools`                                                                           |
| `POST kbn:/api/agent_builder/converse`                                   | `elastic stack kb agent-builder post-agent-builder-converse --input-file '<conversation.json>'`                                    |
| `POST kbn:/api/agent_builder/tools/_execute`                             | `elastic stack kb agent-builder post-agent-builder-tools-execute --input-file '<path>'`                                            |

Workflow-relevant `tool_id`s:

| `tool_id`                                    | Purpose                                                                                        |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `platform.workflows.validate_workflow`       | Validate a YAML string; failure response includes step definitions for referenced step types.  |
| `platform.workflows.workflow_execute_step`   | Execute one step against the real environment (with user confirmation for unsafe steps).       |
| `platform.workflows.get_step_definitions`    | Look up step type params, outputs, examples. `stepType` for exact match, `search` for keyword. |
| `platform.workflows.get_trigger_definitions` | Look up a trigger's full event schema.                                                         |
| `platform.workflows.get_connectors`          | List connector instances configured on the target.                                             |
| `platform.workflows.get_examples`            | Search the bundled example library for working YAML patterns.                                  |

**Notes.**

For `post-workflows-test`, the input file is JSON of the form `{ "workflowYaml": "...", "inputs": {} }` (or `workflowId`
in place of `workflowYaml`). For `post-workflows-workflow`, use `{ "yaml": "...", "id": "..." }` — `id` is optional. For
`put-workflows-workflow-id`, include only the fields to update from `name`, `enabled`, `tags`, `yaml`, and
`description`. Deletion is soft by default. Use `force=true` only when permanent deletion and immediate ID reuse are
intended. The Kibana API version is `2023-10-31`; the CLI sets it automatically.

When invoking read-only `get-` commands from a shell that leaves stdin open (some terminals and agent runtimes do this),
append `</dev/null` to avoid an `EAGAIN: resource temporarily unavailable` crash — e.g.
`elastic stack kb workflows get-workflows-executions-executionid --execution-id "{id}" </dev/null`.
