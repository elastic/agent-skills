# MCP Operations

| HTTP API (shorthand)    | MCP tool invocation                                                                                                                          |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /_cat/indices`     | `execute_read({"target":"elasticsearch","api":"cat.indices","project_id":"<project-id>"})`                                                   |
| `GET /{index}/_mapping` | `execute_read({"target":"elasticsearch","api":"indices.get_mapping","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`  |
| `POST /_query`          | `execute_read({"target":"elasticsearch","api":"esql.query","project_id":"<project-id>","arguments":{"body":{"query":"<esql>"}}})`            |
| `POST /{index}/_search` | `execute_read({"target":"elasticsearch","api":"search","project_id":"<project-id>","arguments":{"path":{"index":"<index>"},"body":<body>}})` |

## Notes

- Replace `<body>` with the JSON request body the step gives, as a JSON object rather than a string or a file name.
- Leave out `body`, or any other argument, when the step gives no value for it.
- Replace `<esql>` with the ES|QL query. Add the step's other request fields, such as `filter` or `params`, beside
  `query` in `body`.
