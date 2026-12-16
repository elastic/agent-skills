# MCP Operations

| HTTP API (shorthand)                         | MCP tool invocation                                                                                                                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /`                                      | `execute_read({"target":"elasticsearch","api":"info","project_id":"<project-id>"})`                                                                                                   |
| `GET /_cat/indices`                          | `execute_read({"target":"elasticsearch","api":"cat.indices","project_id":"<project-id>"})`                                                                                            |
| `GET /{index}/_mapping`                      | `execute_read({"target":"elasticsearch","api":"indices.get_mapping","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`                                           |
| `POST /{index}/_search`                      | `execute_read({"target":"elasticsearch","api":"search","project_id":"<project-id>","arguments":{"path":{"index":"<index>"},"body":<body>}})`                                          |
| `POST /{index}/_validate/query?explain=true` | `execute_read({"target":"elasticsearch","api":"indices.validate_query","project_id":"<project-id>","arguments":{"path":{"index":"<index>"},"query":{"explain":true},"body":<body>}})` |

## Notes

- Replace `<body>` with the JSON request body the step gives, as a JSON object rather than a string or a file name.
- Leave out `body`, or any other argument, when the step gives no value for it.
- Include `"profile": true` in the search body when profiling in steps 2 and 5.
