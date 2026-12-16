# MCP Operations

| HTTP API (shorthand)                                         | MCP tool invocation                                                                                                                                                                                        |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET kbn:/api/context_engine/ai_index`                       | `execute_read({"target":"kibana","api":"context-engine.get-context-engine-ai-index","project_id":"<project-id>"})`                                                                                         |
| `GET kbn:/api/context_engine/ai_index/{aiIndexId}`           | `execute_read({"target":"kibana","api":"context-engine.get-context-engine-ai-index-aiindexid","project_id":"<project-id>","arguments":{"path":{"aiIndexId":"<aiIndexId>"}}})`                              |
| `GET kbn:/api/context_engine/ai_index/{aiIndexId}/_describe` | `execute_read({"target":"kibana","api":"context-engine.get-context-engine-ai-index-aiindexid-describe","project_id":"<project-id>","arguments":{"path":{"aiIndexId":"<aiIndexId>"}}})`                     |
| `POST kbn:/api/context_engine/ai_index/_query`               | `execute_destructive({"target":"kibana","api":"context-engine.post-context-engine-ai-index-query","project_id":"<project-id>","arguments":{"body":{"query":"<esql>","params":<params>,"limit":<limit>}}})` |

## Notes

- Replace `<esql>` with the ES|QL query built from the describe response. `<params>` is the JSON array of query
  parameters and `<limit>` the row cap as a number; leave either out when the step gives none.
- The query API only reads, but the registry classifies it as destructive, so it runs through `execute_destructive`.
