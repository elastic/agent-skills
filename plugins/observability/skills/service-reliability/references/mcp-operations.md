# MCP Operations

| HTTP API (shorthand)                               | MCP tool invocation                                                                                                                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DELETE kbn:/api/observability/slos/{id}`          | `execute_destructive({"target":"kibana","api":"slo.delete-slo","project_id":"<project-id>","arguments":{"path":{"id":"<id>"}}})`                                               |
| `GET /<index>/_mapping`                            | `execute_read({"target":"elasticsearch","api":"indices.get_mapping","project_id":"<project-id>","arguments":{"path":{"index":"<index>"}}})`                                    |
| `GET /_field_caps`                                 | `execute_read({"target":"elasticsearch","api":"field_caps","project_id":"<project-id>","arguments":{"body":{"fields":<fields>}}})`                                             |
| `GET /_ml/anomaly_detectors`                       | `execute_read({"target":"elasticsearch","api":"ml.get_jobs","project_id":"<project-id>"})`                                                                                     |
| `GET /_resolve/index/<pattern>`                    | `execute_read({"target":"elasticsearch","api":"indices.resolve_index","project_id":"<project-id>","arguments":{"path":{"name":"<pattern>"}}})`                                 |
| `GET /_resolve/index/metrics-apm*`                 | `execute_read({"target":"elasticsearch","api":"indices.resolve_index","project_id":"<project-id>","arguments":{"path":{"name":"metrics-apm*"}}})`                              |
| `GET kbn:/api/alerting/rules/_find`                | `execute_read({"target":"kibana","api":"alerting.get-alerting-rules-find","project_id":"<project-id>","arguments":{"query":{"filter":"<filter>"}}})`                           |
| `GET kbn:/api/observability/slos`                  | `execute_read({"target":"kibana","api":"slo.find-slos","project_id":"<project-id>","arguments":{"query":{"kqlQuery":"<kql>"}}})`                                               |
| `GET kbn:/api/observability/slos/_definitions`     | `execute_read({"target":"kibana","api":"slo.get-definitions","project_id":"<project-id>"})`                                                                                    |
| `GET kbn:/api/observability/slos/{id}`             | `execute_read({"target":"kibana","api":"slo.get-slo","project_id":"<project-id>","arguments":{"path":{"id":"<id>"}}})`                                                         |
| `GET kbn:/api/synthetics/monitors`                 | `execute_read({"target":"kibana","api":"synthetics.get-synthetic-monitors","project_id":"<project-id>"})`                                                                      |
| `POST /_query`                                     | `execute_read({"target":"elasticsearch","api":"esql.query","project_id":"<project-id>","arguments":{"body":{"query":"<esql>"}}})`                                              |
| `POST kbn:/api/alerting/rule/{id}`                 | `execute_write({"target":"kibana","api":"alerting.post-alerting-rule-id","project_id":"<project-id>","arguments":{"path":{"id":"<id>"},"body":<body>}})`                       |
| `POST kbn:/api/alerting/rule/{id}/_disable`        | `execute_destructive({"target":"kibana","api":"alerting.post-alerting-rule-id-disable","project_id":"<project-id>","arguments":{"path":{"id":"<id>"}}})`                       |
| `POST kbn:/api/alerting/rule/{id}/snooze_schedule` | `execute_destructive({"target":"kibana","api":"alerting.post-alerting-rule-id-snooze-schedule","project_id":"<project-id>","arguments":{"path":{"id":"<id>"},"body":<body>}})` |
| `POST kbn:/api/maintenance_window`                 | `execute_write({"target":"kibana","api":"maintenance-window.post-maintenance-window","project_id":"<project-id>","arguments":{"body":<body>}})`                                |
| `POST kbn:/api/observability/slos`                 | `execute_write({"target":"kibana","api":"slo.create-slo","project_id":"<project-id>","arguments":{"body":<body>}})`                                                            |
| `POST kbn:/api/observability/slos/{id}/_reset`     | `execute_destructive({"target":"kibana","api":"slo.reset-slo","project_id":"<project-id>","arguments":{"path":{"id":"<id>"}}})`                                                |
| `POST kbn:/api/observability/slos/{id}/disable`    | `execute_destructive({"target":"kibana","api":"slo.disable-slo","project_id":"<project-id>","arguments":{"path":{"id":"<id>"}}})`                                              |
| `POST kbn:/api/observability/slos/{id}/enable`     | `execute_destructive({"target":"kibana","api":"slo.enable-slo","project_id":"<project-id>","arguments":{"path":{"id":"<id>"}}})`                                               |
| `POST kbn:/api/synthetics/monitors`                | `execute_destructive({"target":"kibana","api":"synthetics.post-synthetic-monitors","project_id":"<project-id>","arguments":{"body":<body>}})`                                  |
| `PUT kbn:/api/observability/slos/{id}`             | `execute_destructive({"target":"kibana","api":"slo.update-slo","project_id":"<project-id>","arguments":{"path":{"id":"<id>"},"body":<body>}})`                                 |

## Notes

- Replace `<body>` with the JSON request body the step gives, as a JSON object rather than a string or a file name.
- Leave out `body`, or any other argument, when the step gives no value for it.
- Replace `<esql>` with the ES|QL query. Add the step's other request fields, such as `filter` or `params`, beside
  `query` in `body`.
- Replace `<fields>` with a JSON array of the field names or patterns to check.
- Replace `<filter>` with the KQL filter over rule attributes. Add `per_page` and `page` beside it to page results.
- `<kql>` is a KQL query string over SLO fields, which is that API's own contract.
- For SLO create and update, `<body>` holds the request fields at the top level, as described in
  [slo-api-schemas.md](slo-api-schemas.md).
