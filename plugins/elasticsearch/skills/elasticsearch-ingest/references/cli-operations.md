# CLI Operations

| HTTP API (shorthand)     | `elastic` CLI command                                                                                                                                                                                                        |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DELETE /{index}`        | `elastic es indices delete --index '<index>'`                                                                                                                                                                                |
| `GET /`                  | `elastic es info`                                                                                                                                                                                                            |
| `GET /{index}/_count`    | `elastic es count --index '<index>'`                                                                                                                                                                                         |
| `GET /{index}/_mapping`  | `elastic es indices get-mapping --index '<index>'`                                                                                                                                                                           |
| `POST /_bulk`            | `elastic stack es bulk --input-file '<operations.json>' --refresh wait_for`                                                                                                                                                  |
| `POST /{index}/_bulk`    | CSV: `elastic stack es helpers bulk-ingest --index '<index>' --data-file '<path>' --source-format csv`<br>JSON array or documents-only NDJSON: `elastic stack es helpers bulk-ingest --index '<index>' --data-file '<path>'` |
| `POST /{index}/_refresh` | `elastic es indices refresh --index '<index>'`                                                                                                                                                                               |
| `PUT /{index}`           | `elastic es indices create --index '<index>' --mappings '<json>'`                                                                                                                                                            |

`<operations.json>` contains an `operations` array alternating action and source objects, with the target `_index` in
each action for `POST /_bulk`. `<path>` is a local CSV, JSON array, or documents-only NDJSON file; the helper adds the
bulk action lines and uses the index supplied by `--index`.
