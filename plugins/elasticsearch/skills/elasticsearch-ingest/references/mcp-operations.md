# MCP Operations

| HTTP API (shorthand)     | MCP tool invocation                                                                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DELETE /{index}`        | `execute_destructive({"target":"elasticsearch","api":"indices.delete","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`         |
| `GET /`                  | `execute_read({"target":"elasticsearch","api":"info","project_id":"<project-id>"})`                                                                   |
| `GET /{index}/_count`    | `execute_read({"target":"elasticsearch","api":"count","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`                         |
| `GET /{index}/_mapping`  | `execute_read({"target":"elasticsearch","api":"indices.get_mapping","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`           |
| `POST /_bulk`            | `execute_destructive({"target":"elasticsearch","api":"bulk","project_id":"<project-id>","arguments":{"body":<ndjson>}})`                              |
| `POST /{index}/_bulk`    | `execute_destructive({"target":"elasticsearch","api":"bulk","project_id":"<project-id>","arguments":{"path":{"index":"<index>"},"body":<ndjson>}})`   |
| `POST /{index}/_refresh` | `execute_destructive({"target":"elasticsearch","api":"indices.refresh","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`        |
| `PUT /{index}`           | `execute_write({"target":"elasticsearch","api":"indices.create","project_id":"<project-id>","arguments":{"path":{"index":"<index>"},"body":<body>}})` |

## Notes

- Replace `<body>` with the JSON request body the step gives, as a JSON object rather than a string or a file name.
- Leave out `body`, or any other argument, when the step gives no value for it.
- Replace `<ndjson>` with a JSON array holding one element per NDJSON line, in the original order.
- mcp.elastic.co has no bulk-ingest helper. Parse a CSV, JSON array, or documents-only NDJSON file yourself and
  alternate an action object with each document; with `path.index` set, `{"index":{}}` is enough for the action.
- A whole tool call must stay within 1 MiB. Split a larger load across several calls.
