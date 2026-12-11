# CLI Operations

| HTTP API (shorthand)                           | `elastic` CLI command                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------------- |
| `GET /`                                        | `elastic es info`                                                         |
| `GET /_data_stream/<name>`                     | `elastic es indices get-data-stream --name '<name>'`                      |
| `GET /_resolve/index/<pattern>`                | `elastic es indices resolve-index --name '<pattern>'`                     |
| `GET /<index>/_mapping`                        | `elastic es indices get-mapping --index '<index>'`                        |
| `GET /_field_caps`                             | `elastic es field-caps --index '<index>' --fields '<fields>'`             |
| `POST /_query`                                 | `elastic es esql query --format tsv --query '<esql>'`                     |
| `GET kbn:/api/alerting/rules/_find`            | `elastic kb alerting get-alerting-rules-find --filter '<filter>'`         |
| `GET kbn:/s/{space_id}/api/observability/slos` | `elastic kb slo find-slos-op --space-id '<space_id>' --kql-query '<kql>'` |

The SLO command in published `@elastic/cli@0.7.0` requires `--space-id`; use the current Kibana space ID, or `default`
for the default space.
