# CLI Operations

| HTTP API (shorthand)    | `elastic` CLI command                                             |
| ----------------------- | ----------------------------------------------------------------- |
| `GET /_cat/indices`     | `elastic es cat indices --index '<pattern>'`                      |
| `GET /{index}/_mapping` | `elastic es indices get-mapping --index '<index>'`                |
| `POST /_query`          | `elastic es esql query --format tsv --query '<esql>'`             |
| `POST /{index}/_search` | `elastic es search --index '<index>' --input-file '<query.json>'` |
