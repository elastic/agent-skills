# MCP Operations

| HTTP API (shorthand)      | MCP tool invocation                                                                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /`                   | `execute_read({"target":"elasticsearch","api":"info","project_id":"<project-id>"})`                                                                     |
| `GET /events-v2/_count`   | `execute_read({"target":"elasticsearch","api":"count","project_id":"<project-id>","arguments":{"path":{"index":"events-v2"}}})`                         |
| `GET /events-v2/_mapping` | `execute_read({"target":"elasticsearch","api":"indices.get_mapping","project_id":"<project-id>","arguments":{"path":{"index":"events-v2"}}})`           |
| `GET /products/_mapping`  | `execute_read({"target":"elasticsearch","api":"indices.get_mapping","project_id":"<project-id>","arguments":{"path":{"index":"products"}}})`            |
| `GET /{index}/_count`     | `execute_read({"target":"elasticsearch","api":"count","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`                           |
| `GET /{index}/_mapping`   | `execute_read({"target":"elasticsearch","api":"indices.get_mapping","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`             |
| `POST /_reindex`          | `execute_destructive({"target":"elasticsearch","api":"reindex","project_id":"<project-id>","arguments":{"body":<body>}})`                               |
| `PUT /events-v2`          | `execute_write({"target":"elasticsearch","api":"indices.create","project_id":"<project-id>","arguments":{"path":{"index":"events-v2"},"body":<body>}})` |
| `PUT /products`           | `execute_write({"target":"elasticsearch","api":"indices.create","project_id":"<project-id>","arguments":{"path":{"index":"products"},"body":<body>}})`  |
| `PUT /{index}`            | `execute_write({"target":"elasticsearch","api":"indices.create","project_id":"<project-id>","arguments":{"path":{"index":"<index>"},"body":<body>}})`   |

## Notes

- Replace `<body>` with the JSON request body the step gives, as a JSON object rather than a string or a file name.
- Leave out `body`, or any other argument, when the step gives no value for it.
