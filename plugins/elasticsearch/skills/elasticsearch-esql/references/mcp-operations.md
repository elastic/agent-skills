# MCP Operations

| HTTP API (shorthand)                | MCP tool invocation                                                                                                                                              |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /`                             | `execute_read({"target":"elasticsearch","api":"info","project_id":"<project-id>"})`                                                                              |
| `GET /_cat/indices`                 | `execute_read({"target":"elasticsearch","api":"cat.indices","project_id":"<project-id>"})`                                                                       |
| `GET /_query/dataset`               | `execute_read({"target":"elasticsearch","api":"esql.get_dataset","project_id":"<project-id>"})`                                                                  |
| `GET /_resolve/index/{name}`        | `execute_read({"target":"elasticsearch","api":"indices.resolve_index","project_id":"<project-id>","arguments":{"path":{"name":"<name>"}}})`                      |
| `GET /{index}/_mapping`             | `execute_read({"target":"elasticsearch","api":"indices.get_mapping","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`                      |
| `GET /{index}/_settings/index.mode` | `execute_read({"target":"elasticsearch","api":"indices.get_settings","project_id":"<project-id>","arguments":{"path":{"index":"<index>","name":"index.mode"}}})` |
| `POST /_query`                      | `execute_read({"target":"elasticsearch","api":"esql.query","project_id":"<project-id>","arguments":{"body":{"query":"<esql>"}}})`                                |

## Notes

- Replace `<esql>` with the ES|QL query. Add the step's other request fields, such as `filter` or `params`, beside
  `query` in `body`.
