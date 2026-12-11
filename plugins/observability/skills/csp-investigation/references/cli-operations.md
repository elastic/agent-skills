# CLI Operations

| HTTP API (shorthand)                          | `elastic` CLI command                                                  |
| --------------------------------------------- | ---------------------------------------------------------------------- |
| `GET /_field_caps`                            | `elastic es field-caps --index '<index>' --fields '<fields>'`          |
| `GET /_resolve/index/<pattern>`               | `elastic es indices resolve-index --name '<pattern>'`                  |
| `GET /_resolve/index/metrics-*`               | `elastic es indices resolve-index --name 'metrics-*'`                  |
| `GET /_resolve/index/metrics-aws.*.otel-*`    | `elastic es indices resolve-index --name 'metrics-aws.*.otel-*'`       |
| `GET kbn:/api/alerting/rules/_find`           | `elastic kb alerting get-alerting-rules-find --filter '<filter>'`      |
| `GET kbn:/s/{spaceId}/api/observability/slos` | `elastic kb slo find-slos-op --space-id {spaceId} --kql-query '<kql>'` |
| `POST /_query`                                | `elastic es esql query --format tsv --query '<esql>'`                  |
