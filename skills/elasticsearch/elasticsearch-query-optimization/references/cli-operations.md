# CLI Operations

| HTTP API (shorthand)                         | `elastic` CLI command                                                                 |
| -------------------------------------------- | ------------------------------------------------------------------------------------- |
| `GET /`                                      | `elastic es info`                                                                     |
| `GET /_cat/indices`                          | `elastic es cat indices --index '<pattern>'`                                          |
| `GET /{index}/_mapping`                      | `elastic es indices get-mapping --index '<index>'`                                    |
| `POST /{index}/_search`                      | `elastic es search --index '<index>' --input-file '<search-body.json>'`               |
| `POST /{index}/_validate/query?explain=true` | `elastic es indices validate-query --index '<index>' --explain true --query '<json>'` |

Include `"profile": true` in the search JSON body (or pass `--profile true`) when profiling in steps 2 and 5.
