# MCP Operations

| HTTP API (shorthand)                                | MCP tool invocation                                                                                                                                                                                 |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /`                                             | `execute_read({"target":"elasticsearch","api":"info","project_id":"<project-id>"})`                                                                                                                 |
| `GET /_cat/indices`                                 | `execute_read({"target":"elasticsearch","api":"cat.indices","project_id":"<project-id>"})`                                                                                                          |
| `GET /knowledge-base/_search`                       | `execute_read({"target":"elasticsearch","api":"search","project_id":"<project-id>","arguments":{"path":{"index":"knowledge-base"}}})`                                                               |
| `GET /products/_search`                             | `execute_read({"target":"elasticsearch","api":"search","project_id":"<project-id>","arguments":{"path":{"index":"products"}}})`                                                                     |
| `GET /{index}/_count`                               | `execute_read({"target":"elasticsearch","api":"count","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`                                                                       |
| `GET /{index}/_mapping`                             | `execute_read({"target":"elasticsearch","api":"indices.get_mapping","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`                                                         |
| `POST /_aliases`                                    | `execute_any({"target":"elasticsearch","api":"indices.update_aliases","project_id":"<project-id>","arguments":{"body":<body>}})`                                                                    |
| `POST /_bulk`                                       | `execute_any({"target":"elasticsearch","api":"bulk","project_id":"<project-id>","arguments":{"body":<ndjson>}})`                                                                                    |
| `POST /_query`                                      | `execute_read({"target":"elasticsearch","api":"esql.query","project_id":"<project-id>","arguments":{"body":{"query":"<esql>"}}})`                                                                   |
| `POST /knowledge-base/_search`                      | `execute_read({"target":"elasticsearch","api":"search","project_id":"<project-id>","arguments":{"path":{"index":"knowledge-base"},"body":<body>}})`                                                 |
| `POST /my-index/_rank_eval`                         | `execute_read({"target":"elasticsearch","api":"rank_eval","project_id":"<project-id>","arguments":{"path":{"index":"my-index"},"body":<body>}})`                                                    |
| `POST /my-index/_search`                            | `execute_read({"target":"elasticsearch","api":"search","project_id":"<project-id>","arguments":{"path":{"index":"my-index"},"body":<body>}})`                                                       |
| `POST /products/_search`                            | `execute_read({"target":"elasticsearch","api":"search","project_id":"<project-id>","arguments":{"path":{"index":"products"},"body":<body>}})`                                                       |
| `POST /{index}/_search`                             | `execute_read({"target":"elasticsearch","api":"search","project_id":"<project-id>","arguments":{"path":{"index":"<index>"},"body":<body>}})`                                                        |
| `PUT /_ilm/policy/vector-rollover`                  | Gap: `ilm.put_lifecycle` is not available on Elastic Cloud Serverless, so mcp.elastic.co does not serve it.                                                                                         |
| `PUT /_inference/<task_type>/my-inference-endpoint` | `execute_write({"target":"elasticsearch","api":"inference.put","project_id":"<project-id>","arguments":{"path":{"task_type":"<task_type>","inference_id":"my-inference-endpoint"},"body":<body>}})` |
| `PUT /_ingest/pipeline/embed-knowledge-base`        | `execute_any({"target":"elasticsearch","api":"ingest.put_pipeline","project_id":"<project-id>","arguments":{"path":{"id":"embed-knowledge-base"},"body":<body>}})`                                  |
| `PUT /_ingest/pipeline/embedding-pipeline`          | `execute_any({"target":"elasticsearch","api":"ingest.put_pipeline","project_id":"<project-id>","arguments":{"path":{"id":"embedding-pipeline"},"body":<body>}})`                                    |
| `PUT /_ingest/pipeline/{name}`                      | `execute_any({"target":"elasticsearch","api":"ingest.put_pipeline","project_id":"<project-id>","arguments":{"path":{"id":"<name>"},"body":<body>}})`                                                |
| `PUT /_query_rules/my-ruleset`                      | `execute_any({"target":"elasticsearch","api":"query-rules.put_ruleset","project_id":"<project-id>","arguments":{"path":{"ruleset_id":"my-ruleset"},"body":<body>}})`                                |
| `PUT /_synonyms/my-synonyms`                        | `execute_any({"target":"elasticsearch","api":"synonyms.put_synonym","project_id":"<project-id>","arguments":{"path":{"id":"my-synonyms"},"body":<body>}})`                                          |
| `PUT /_synonyms/product-synonyms`                   | `execute_any({"target":"elasticsearch","api":"synonyms.put_synonym","project_id":"<project-id>","arguments":{"path":{"id":"product-synonyms"},"body":<body>}})`                                     |
| `PUT /_synonyms/{id}`                               | `execute_any({"target":"elasticsearch","api":"synonyms.put_synonym","project_id":"<project-id>","arguments":{"path":{"id":"<id>"},"body":<body>}})`                                                 |
| `PUT /knowledge-base`                               | `execute_write({"target":"elasticsearch","api":"indices.create","project_id":"<project-id>","arguments":{"path":{"index":"knowledge-base"},"body":<body>}})`                                        |
| `PUT /my-index`                                     | `execute_write({"target":"elasticsearch","api":"indices.create","project_id":"<project-id>","arguments":{"path":{"index":"my-index"},"body":<body>}})`                                              |
| `PUT /products`                                     | `execute_write({"target":"elasticsearch","api":"indices.create","project_id":"<project-id>","arguments":{"path":{"index":"products"},"body":<body>}})`                                              |
| `PUT /products-v1`                                  | `execute_write({"target":"elasticsearch","api":"indices.create","project_id":"<project-id>","arguments":{"path":{"index":"products-v1"},"body":<body>}})`                                           |
| `PUT /{index}`                                      | `execute_write({"target":"elasticsearch","api":"indices.create","project_id":"<project-id>","arguments":{"path":{"index":"<index>"},"body":<body>}})`                                               |

## Notes

- Replace `<body>` with the JSON request body the step gives, as a JSON object rather than a string or a file name.
- Leave out `body`, or any other argument, when the step gives no value for it.
- Replace `<ndjson>` with a JSON array holding one element per NDJSON line, in the original order.
- Replace `<esql>` with the ES|QL query. Add the step's other request fields, such as `filter` or `params`, beside
  `query` in `body`.
- Keep the read/write approval protocol in the [cluster access reference](cluster-access/cluster-access.md). These
  mappings do not authorize writes.
