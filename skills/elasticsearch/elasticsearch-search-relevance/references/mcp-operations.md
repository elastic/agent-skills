# MCP Operations

| HTTP API (shorthand)                             | MCP tool invocation                                                                                                                                                                               |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /`                                          | `execute_read({"target":"elasticsearch","api":"info","project_id":"<project-id>"})`                                                                                                               |
| `GET /_cat/indices`                              | `execute_read({"target":"elasticsearch","api":"cat.indices","project_id":"<project-id>"})`                                                                                                        |
| `GET /_query_rules/{ruleset_id}`                 | `execute_read({"target":"elasticsearch","api":"query-rules.get_ruleset","project_id":"<project-id>","arguments":{"path":{"ruleset_id":"<ruleset_id>"}}})`                                         |
| `GET /{index}/_mapping`                          | `execute_read({"target":"elasticsearch","api":"indices.get_mapping","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`                                                       |
| `POST /_query`                                   | `execute_read({"target":"elasticsearch","api":"esql.query","project_id":"<project-id>","arguments":{"body":{"query":"<esql>"}}})`                                                                 |
| `POST /_query_rules/{ruleset_id}/_test`          | `execute_read({"target":"elasticsearch","api":"query-rules.test","project_id":"<project-id>","arguments":{"path":{"ruleset_id":"<ruleset_id>"},"body":<body>}})`                                  |
| `POST /catalog/_search`                          | `execute_read({"target":"elasticsearch","api":"search","project_id":"<project-id>","arguments":{"path":{"index":"catalog"},"body":<body>}})`                                                      |
| `POST /{index}/_analyze`                         | `execute_read({"target":"elasticsearch","api":"indices.analyze","project_id":"<project-id>","arguments":{"path":{"index":"<index>"},"body":<body>}})`                                             |
| `POST /{index}/_search`                          | `execute_read({"target":"elasticsearch","api":"search","project_id":"<project-id>","arguments":{"path":{"index":"<index>"},"body":<body>}})`                                                      |
| `PUT /_query_rules/catalog-sale-pin`             | `execute_destructive({"target":"elasticsearch","api":"query-rules.put_ruleset","project_id":"<project-id>","arguments":{"path":{"ruleset_id":"catalog-sale-pin"},"body":<body>}})`                |
| `PUT /_query_rules/{ruleset_id}`                 | `execute_destructive({"target":"elasticsearch","api":"query-rules.put_ruleset","project_id":"<project-id>","arguments":{"path":{"ruleset_id":"<ruleset_id>"},"body":<body>}})`                    |
| `PUT /_query_rules/{ruleset_id}/_rule/{rule_id}` | `execute_destructive({"target":"elasticsearch","api":"query-rules.put_rule","project_id":"<project-id>","arguments":{"path":{"ruleset_id":"<ruleset_id>","rule_id":"<rule_id>"},"body":<body>}})` |
| `PUT /_synonyms/{set_id}`                        | `execute_destructive({"target":"elasticsearch","api":"synonyms.put_synonym","project_id":"<project-id>","arguments":{"path":{"id":"<set_id>"},"body":<body>}})`                                   |

## Notes

- Replace `<body>` with the JSON request body the step gives, as a JSON object rather than a string or a file name.
- Leave out `body`, or any other argument, when the step gives no value for it.
- Replace `<esql>` with the ES|QL query. Add the step's other request fields, such as `filter` or `params`, beside
  `query` in `body`.
