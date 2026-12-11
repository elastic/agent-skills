# CLI Operations

| HTTP API (shorthand)                                                                  | `elastic` CLI command                                                                                         |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `GET /`                                                                               | `elastic es info`                                                                                             |
| `GET /<index>/_mapping`                                                               | `elastic es indices get-mapping --index '<index>'`                                                            |
| `GET /_field_caps`                                                                    | `elastic es field-caps --index '<index>' --fields '<fields>'`                                                 |
| `GET kbn:/api/alerting/rules/_find`                                                   | `elastic kb alerting get-alerting-rules-find --filter '<filter>'`                                             |
| `GET kbn:/api/alerting/rules/_find?per_page=100&filter=alert.attributes.enabled:true` | `elastic stack kb alerting get-alerting-rules-find --per-page '100' --filter 'alert.attributes.enabled:true'` |
| `POST /_query`                                                                        | `elastic es esql query --format tsv --query '<esql>'`                                                         |
