# MCP Operations

| HTTP API (shorthand)                            | MCP tool invocation                                                                                                                                            |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /_resolve/index/{pattern}`                 | `execute_read({"target":"elasticsearch","api":"indices.resolve_index","project_id":"<project-id>","arguments":{"path":{"name":"<pattern>"}}})`                 |
| `POST /.alerts-security.alerts-*/_search`       | `execute_read({"target":"elasticsearch","api":"search","project_id":"<project-id>","arguments":{"path":{"index":".alerts-security.alerts-*"},"body":<body>}})` |
| `POST /_query`                                  | `execute_read({"target":"elasticsearch","api":"esql.query","project_id":"<project-id>","arguments":{"body":{"query":"<esql>"}}})`                              |
| `POST /{index}/_count`                          | `execute_read({"target":"elasticsearch","api":"count","project_id":"<project-id>","arguments":{"path":{"index":"<index>"},"body":<body>}})`                    |
| `POST kbn:/api/detection_engine/signals/status` | `execute_any({"target":"kibana","api":"security-detections-api.set-alerts-status","project_id":"<project-id>","arguments":{"body":<body>}})`                   |

## Notes

- Replace `<body>` with the JSON request body the step gives, as a JSON object rather than a string or a file name.
- Leave out `body`, or any other argument, when the step gives no value for it.
- Replace `<esql>` with the ES|QL query. Add the step's other request fields, such as `filter` or `params`, beside
  `query` in `body`.
