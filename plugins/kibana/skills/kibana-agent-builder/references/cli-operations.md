# CLI Operations

| HTTP API (shorthand)                             | `elastic` CLI command                                                                                                            |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `GET kbn:/api/agent_builder/tools`               | `elastic kb agent-builder get-agent-builder-tools`                                                                               |
| `POST kbn:/api/agent_builder/tools`              | `elastic kb agent-builder post-agent-builder-tools --id '<id>' --type '<type>' --description '<desc>' --configuration '<json>'`  |
| `GET kbn:/api/agent_builder/tools/{toolId}`      | `elastic kb agent-builder get-agent-builder-tools-toolid --tool-id '<toolId>'`                                                   |
| `PUT kbn:/api/agent_builder/tools/{toolId}`      | `elastic kb agent-builder put-agent-builder-tools-toolid --tool-id '<toolId>' --input-file '<updates.json>'`                     |
| `DELETE kbn:/api/agent_builder/tools/{toolId}`   | `elastic kb agent-builder delete-agent-builder-tools-toolid --tool-id '<toolId>'`                                                |
| `POST kbn:/api/agent_builder/tools/_execute`     | `elastic kb agent-builder post-agent-builder-tools-execute --tool-id '<toolId>' --tool-params '<json>'`                          |
| `GET kbn:/api/agent_builder/agents`              | `elastic kb agent-builder get-agent-builder-agents`                                                                              |
| `POST kbn:/api/agent_builder/agents`             | `elastic kb agent-builder post-agent-builder-agents --id '<id>' --name '<name>' --description '<desc>' --configuration '<json>'` |
| `GET kbn:/api/agent_builder/agents/{agentId}`    | `elastic kb agent-builder get-agent-builder-agents-id --id '<agentId>'`                                                          |
| `PUT kbn:/api/agent_builder/agents/{agentId}`    | `elastic kb agent-builder put-agent-builder-agents-id --id '<agentId>' --input-file '<updates.json>'`                            |
| `DELETE kbn:/api/agent_builder/agents/{agentId}` | `elastic kb agent-builder delete-agent-builder-agents-id --id '<agentId>'`                                                       |
| `POST kbn:/api/agent_builder/converse/async`     | `elastic kb agent-builder post-agent-builder-converse-async --agent-id '<agentId>' --input '<message>'`                          |
