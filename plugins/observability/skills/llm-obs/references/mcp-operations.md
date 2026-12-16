# MCP Operations

| HTTP API (shorthand)                | MCP tool invocation                                                                                                                                  |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /`                             | `execute_read({"target":"elasticsearch","api":"info","project_id":"<project-id>"})`                                                                  |
| `GET /<index>/_mapping`             | `execute_read({"target":"elasticsearch","api":"indices.get_mapping","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`          |
| `GET /_data_stream/<name>`          | `execute_read({"target":"elasticsearch","api":"indices.get_data_stream","project_id":"<project-id>","arguments":{"path":{"name":"<name>"}}})`        |
| `GET /_field_caps`                  | `execute_read({"target":"elasticsearch","api":"field_caps","project_id":"<project-id>","arguments":{"body":{"fields":<fields>}}})`                   |
| `GET /_resolve/index/<pattern>`     | `execute_read({"target":"elasticsearch","api":"indices.resolve_index","project_id":"<project-id>","arguments":{"path":{"name":"<pattern>"}}})`       |
| `GET kbn:/api/alerting/rules/_find` | `execute_read({"target":"kibana","api":"alerting.get-alerting-rules-find","project_id":"<project-id>","arguments":{"query":{"filter":"<filter>"}}})` |
| `GET kbn:/api/observability/slos`   | `execute_read({"target":"kibana","api":"slo.find-slos","project_id":"<project-id>","arguments":{"query":{"kqlQuery":"<kql>"}}})`                     |
| `POST /_query`                      | `execute_read({"target":"elasticsearch","api":"esql.query","project_id":"<project-id>","arguments":{"body":{"query":"<esql>"}}})`                    |

## Notes

- Replace `<esql>` with the ES|QL query. Add the step's other request fields, such as `filter` or `params`, beside
  `query` in `body`.
- Replace `<fields>` with a JSON array of the field names or patterns to check.
- Replace `<filter>` with the KQL filter over rule attributes. Add `per_page` and `page` beside it to page results.
- `<kql>` is a KQL query string over SLO fields, which is that API's own contract.
