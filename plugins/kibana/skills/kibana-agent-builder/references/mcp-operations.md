# MCP Operations

| HTTP API (shorthand)                             | MCP tool invocation                                                                                                                                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DELETE kbn:/api/agent_builder/agents/{agentId}` | `execute_destructive({"target":"kibana","api":"agent-builder.delete-agent-builder-agents-id","project_id":"<project-id>","arguments":{"path":{"id":"<agentId>"}}})`                                    |
| `DELETE kbn:/api/agent_builder/tools/{toolId}`   | `execute_destructive({"target":"kibana","api":"agent-builder.delete-agent-builder-tools-toolid","project_id":"<project-id>","arguments":{"path":{"toolId":"<toolId>"}}})`                              |
| `GET kbn:/api/agent_builder/agents`              | `execute_read({"target":"kibana","api":"agent-builder.get-agent-builder-agents","project_id":"<project-id>"})`                                                                                         |
| `GET kbn:/api/agent_builder/agents/{agentId}`    | `execute_read({"target":"kibana","api":"agent-builder.get-agent-builder-agents-id","project_id":"<project-id>","arguments":{"path":{"id":"<agentId>"}}})`                                              |
| `GET kbn:/api/agent_builder/tools`               | `execute_read({"target":"kibana","api":"agent-builder.get-agent-builder-tools","project_id":"<project-id>"})`                                                                                          |
| `GET kbn:/api/agent_builder/tools/{toolId}`      | `execute_read({"target":"kibana","api":"agent-builder.get-agent-builder-tools-toolid","project_id":"<project-id>","arguments":{"path":{"toolId":"<toolId>"}}})`                                        |
| `POST kbn:/api/agent_builder/agents`             | `execute_write({"target":"kibana","api":"agent-builder.post-agent-builder-agents","project_id":"<project-id>","arguments":{"body":<body>}})`                                                           |
| `POST kbn:/api/agent_builder/converse/async`     | `execute_destructive({"target":"kibana","api":"agent-builder.post-agent-builder-converse-async","project_id":"<project-id>","arguments":{"body":<body>}})`                                             |
| `POST kbn:/api/agent_builder/tools`              | `execute_write({"target":"kibana","api":"agent-builder.post-agent-builder-tools","project_id":"<project-id>","arguments":{"body":<body>}})`                                                            |
| `POST kbn:/api/agent_builder/tools/_execute`     | `execute_destructive({"target":"kibana","api":"agent-builder.post-agent-builder-tools-execute","project_id":"<project-id>","arguments":{"body":{"tool_id":"<tool_id>","tool_params":<tool-params>}}})` |
| `PUT kbn:/api/agent_builder/agents/{agentId}`    | `execute_destructive({"target":"kibana","api":"agent-builder.put-agent-builder-agents-id","project_id":"<project-id>","arguments":{"path":{"id":"<agentId>"},"body":<body>}})`                         |
| `PUT kbn:/api/agent_builder/tools/{toolId}`      | `execute_destructive({"target":"kibana","api":"agent-builder.put-agent-builder-tools-toolid","project_id":"<project-id>","arguments":{"path":{"toolId":"<toolId>"},"body":<body>}})`                   |

## Notes

- Replace `<body>` with the JSON request body the step gives, as a JSON object rather than a string or a file name.
- Leave out `body`, or any other argument, when the step gives no value for it.
- Replace `<tool_id>` with the Agent Builder tool to run and `<tool-params>` with the JSON object of its parameters.
