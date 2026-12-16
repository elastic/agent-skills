# CLI Operations

| HTTP API (shorthand)                | `elastic` CLI command                                             |
| ----------------------------------- | ----------------------------------------------------------------- |
| `GET /`                             | `elastic es info`                                                 |
| `GET /_data_stream/<name>`          | `elastic es indices get-data-stream --name '<name>'`              |
| `GET /_resolve/index/<pattern>`     | `elastic es indices resolve-index --name '<pattern>'`             |
| `GET /<index>/_mapping`             | `elastic es indices get-mapping --index '<index>'`                |
| `GET /_field_caps`                  | `elastic es field-caps --index '<index>' --fields '<fields>'`     |
| `POST /_query`                      | `elastic es esql query --format tsv --query '<esql>'`             |
| `GET kbn:/api/alerting/rules/_find` | `elastic kb alerting get-alerting-rules-find --filter '<filter>'` |
| `GET kbn:/api/observability/slos`   | `elastic kb slo find-slos --kql-query '<kql>'`                    |
