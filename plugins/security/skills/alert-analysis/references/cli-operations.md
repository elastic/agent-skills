# CLI Operations

| HTTP API (shorthand)                            | `elastic` CLI command                                                                               |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `POST /.alerts-security.alerts-*/_search`       | `elastic es search --index '.alerts-security.alerts-*' --input-file '<query.json>'`                 |
| `POST /{index}/_count`                          | `elastic es count --index '<index>' --input-file '<query.json>'`                                    |
| `POST /_query`                                  | `elastic es esql query --format tsv --query '<esql>'`                                               |
| `GET /_resolve/index/{pattern}`                 | `elastic es indices resolve-index --name '<pattern>'`                                               |
| `POST kbn:/api/detection_engine/signals/status` | `elastic kb security-detections-api set-alerts-status --signal-ids '<ids>' --status 'acknowledged'` |
