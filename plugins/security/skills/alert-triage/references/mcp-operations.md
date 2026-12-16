# MCP Operations

| HTTP API (shorthand)            | MCP tool invocation                                                                                                                            |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /_resolve/index/{pattern}` | `execute_read({"target":"elasticsearch","api":"indices.resolve_index","project_id":"<project-id>","arguments":{"path":{"name":"<pattern>"}}})` |
| `POST /_query`                  | `execute_read({"target":"elasticsearch","api":"esql.query","project_id":"<project-id>","arguments":{"body":{"query":"<esql>"}}})`              |

## Notes

- Replace `<esql>` with the ES|QL query. Add the step's other request fields, such as `filter` or `params`, beside
  `query` in `body`.
