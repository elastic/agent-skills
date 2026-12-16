# CLI Operations

| HTTP API (shorthand)      | `elastic` CLI command                                                                                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /`                   | `elastic es info`                                                                                                                                                  |
| `GET /events-v2/_count`   | `elastic es count --index 'events-v2'`                                                                                                                             |
| `GET /events-v2/_mapping` | `elastic es indices get-mapping --index 'events-v2'`                                                                                                               |
| `GET /products/_mapping`  | `elastic es indices get-mapping --index 'products'`                                                                                                                |
| `GET /{index}/_count`     | `elastic es count --index '<index>'`                                                                                                                               |
| `GET /{index}/_mapping`   | `elastic es indices get-mapping --index '<index>'`                                                                                                                 |
| `POST /_reindex`          | `elastic es reindex --source '<json>' --dest '<json>'`                                                                                                             |
| `PUT /events-v2`          | `elastic es indices create --index 'events-v2' --input-file '<index.json>'`                                                                                        |
| `PUT /products`           | `elastic es indices create --index 'products' --input-file '<index.json>'`                                                                                         |
| `PUT /{index}`            | `elastic es indices create --index '<index>' --mappings '<json>' --settings '<json>'`<br>`elastic es indices create --index '<index>' --input-file '<index.json>'` |
