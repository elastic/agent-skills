# CLI Operations

| HTTP API (shorthand)                                | `elastic` CLI command                                                                                                             |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `GET /`                                             | `elastic es info`                                                                                                                 |
| `GET /_cat/indices`                                 | `elastic es cat indices --index '<pattern>'`                                                                                      |
| `GET /knowledge-base/_search`                       | `elastic es search --index 'knowledge-base'`                                                                                      |
| `GET /products/_search`                             | `elastic es search --index 'products'`                                                                                            |
| `GET /{index}/_count`                               | `elastic es count --index '<index>'`                                                                                              |
| `GET /{index}/_mapping`                             | `elastic es indices get-mapping --index '<index>'`                                                                                |
| `POST /_aliases`                                    | `elastic es indices update-aliases --actions '<json>'`                                                                            |
| `POST /_bulk`                                       | `elastic es bulk --index '<index>' --input-file '<operations.json>'`                                                              |
| `POST /_query`                                      | `elastic es esql query --format tsv --query "<esql>"`                                                                             |
| `POST /knowledge-base/_search`                      | `elastic es search --index 'knowledge-base' --input-file '<search.json>'`                                                         |
| `POST /my-index/_rank_eval`                         | `elastic stack es rank-eval --index 'my-index' --input-file '<rank-eval.json>'`                                                   |
| `POST /my-index/_search`                            | `elastic stack es search --index 'my-index' --input-file '<search.json>'`                                                         |
| `POST /products/_search`                            | `elastic es search --index 'products' --input-file '<search.json>'`                                                               |
| `POST /{index}/_search`                             | `elastic es search --index '<index>' --input-file '<search-body.json>'`                                                           |
| `PUT /_ilm/policy/vector-rollover`                  | Gap: CLI 0.7.0 exposes the policy name but omits the policy request body from its input schema; it cannot represent this request. |
| `PUT /_inference/<task_type>/my-inference-endpoint` | `elastic stack es inference put --task-type '<task_type>' --inference-id 'my-inference-endpoint' --input-file '<inference.json>'` |
| `PUT /_ingest/pipeline/embed-knowledge-base`        | `elastic stack es ingest put-pipeline --id 'embed-knowledge-base' --input-file '<pipeline.json>'`                                 |
| `PUT /_ingest/pipeline/embedding-pipeline`          | `elastic stack es ingest put-pipeline --id 'embedding-pipeline' --input-file '<pipeline.json>'`                                   |
| `PUT /_ingest/pipeline/{name}`                      | `elastic es ingest put-pipeline --id '<name>' --input-file '<json-path>'`                                                         |
| `PUT /_query_rules/my-ruleset`                      | `elastic stack es query-rules put-ruleset --ruleset-id 'my-ruleset' --input-file '<ruleset.json>'`                                |
| `PUT /_synonyms/my-synonyms`                        | `elastic stack es synonyms put-synonym --id 'my-synonyms' --input-file '<synonyms.json>'`                                         |
| `PUT /_synonyms/product-synonyms`                   | `elastic stack es synonyms put-synonym --id 'product-synonyms' --input-file '<synonyms.json>'`                                    |
| `PUT /_synonyms/{id}`                               | `elastic es synonyms put-synonym --id '<id>' --synonyms-set '<json>'`                                                             |
| `PUT /knowledge-base`                               | `elastic es indices create --index 'knowledge-base' --input-file '<index.json>'`                                                  |
| `PUT /my-index`                                     | `elastic es indices create --index 'my-index' --input-file '<index.json>'`                                                        |
| `PUT /products`                                     | `elastic es indices create --index 'products' --input-file '<index.json>'`                                                        |
| `PUT /products-v1`                                  | `elastic es indices create --index 'products-v1' --input-file '<index.json>'`                                                     |
| `PUT /{index}`                                      | `elastic es indices create --index '<index>' --mappings '<json>' --aliases '<json>'`                                              |
