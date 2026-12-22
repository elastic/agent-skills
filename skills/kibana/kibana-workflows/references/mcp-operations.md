# MCP Operations

| HTTP API (shorthand)                                                     | MCP tool invocation                                                                                                                                                                                            |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DELETE kbn:/api/agent_builder/conversations/{conversation_id}`          | `execute_any({"target":"kibana","api":"agent-builder.delete-agent-builder-conversations-conversation-id","project_id":"<project-id>","arguments":{"path":{"conversation_id":"<conversation_id>"}}})`           |
| `DELETE kbn:/api/workflows/workflow/{id}?force=true`                     | `execute_any({"target":"kibana","api":"workflows.delete-workflows-workflow-id","project_id":"<project-id>","arguments":{"path":{"id":"<id>"},"query":{"force":true}}})`                                        |
| `GET kbn:/api/agent_builder/conversations/{conversation_id}/attachments` | `execute_read({"target":"kibana","api":"agent-builder.get-agent-builder-conversations-conversation-id-attachments","project_id":"<project-id>","arguments":{"path":{"conversation_id":"<conversation_id>"}}})` |
| `GET kbn:/api/agent_builder/tools`                                       | `execute_read({"target":"kibana","api":"agent-builder.get-agent-builder-tools","project_id":"<project-id>"})`                                                                                                  |
| `GET kbn:/api/workflows/connectors`                                      | `execute_read({"target":"kibana","api":"workflows.get-workflows-connectors","project_id":"<project-id>"})`                                                                                                     |
| `GET kbn:/api/workflows/executions/{executionId}`                        | `execute_read({"target":"kibana","api":"workflows.get-workflows-executions-executionid","project_id":"<project-id>","arguments":{"path":{"executionId":"<executionId>"}}})`                                    |
| `GET kbn:/api/workflows/executions/{executionId}/logs`                   | `execute_read({"target":"kibana","api":"workflows.get-workflows-executions-executionid-logs","project_id":"<project-id>","arguments":{"path":{"executionId":"<executionId>"}}})`                               |
| `GET kbn:/api/workflows/schema?loose=false`                              | `execute_read({"target":"kibana","api":"workflows.get-workflows-schema","project_id":"<project-id>","arguments":{"query":{"loose":false}}})`                                                                   |
| `POST kbn:/api/agent_builder/converse`                                   | `execute_any({"target":"kibana","api":"agent-builder.post-agent-builder-converse","project_id":"<project-id>","arguments":{"body":<body>}})`                                                                   |
| `POST kbn:/api/agent_builder/tools/_execute`                             | `execute_any({"target":"kibana","api":"agent-builder.post-agent-builder-tools-execute","project_id":"<project-id>","arguments":{"body":{"tool_id":"<tool_id>","tool_params":<tool-params>}}})`                 |
| `POST kbn:/api/workflows/step/test`                                      | `execute_any({"target":"kibana","api":"workflows.post-workflows-step-test","project_id":"<project-id>","arguments":{"body":<body>}})`                                                                          |
| `POST kbn:/api/workflows/test`                                           | `execute_any({"target":"kibana","api":"workflows.post-workflows-test","project_id":"<project-id>","arguments":{"body":<body>}})`                                                                               |
| `POST kbn:/api/workflows/workflow`                                       | `execute_write({"target":"kibana","api":"workflows.post-workflows-workflow","project_id":"<project-id>","arguments":{"body":<body>}})`                                                                         |
| `POST kbn:/api/workflows/workflow/{id}/run`                              | `execute_any({"target":"kibana","api":"workflows.post-workflows-workflow-id-run","project_id":"<project-id>","arguments":{"path":{"id":"<id>"},"body":<body>}})`                                               |
| `PUT kbn:/api/workflows/workflow/{id}`                                   | `execute_any({"target":"kibana","api":"workflows.put-workflows-workflow-id","project_id":"<project-id>","arguments":{"path":{"id":"<id>"},"body":<body>}})`                                                    |

## Notes

- Replace `<body>` with the JSON request body the step gives, as a JSON object rather than a string or a file name.
- Leave out `body`, or any other argument, when the step gives no value for it.
- Replace `<tool_id>` with the Agent Builder tool to run and `<tool-params>` with the JSON object of its parameters.
- For `workflows.post-workflows-test`, `<body>` is `{"workflowYaml":"...","inputs":{}}`, or `workflowId` in place of
  `workflowYaml`. For `workflows.post-workflows-workflow`, it is `{"yaml":"...","id":"..."}` with `id` optional. For
  `workflows.put-workflows-workflow-id`, include only the fields to update from `name`, `enabled`, `tags`, `yaml`, and
  `description`.
- Deletion is soft by default. Pass `force` only when permanent deletion and immediate ID reuse are intended.
