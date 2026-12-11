# CLI Operations

| HTTP API (shorthand)                                                          | `elastic` CLI command                                                                                                       |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `DELETE /my-index-v1`                                                         | `elastic es indices delete --index 'my-index-v1'`                                                                           |
| `GET /`                                                                       | `elastic es info`                                                                                                           |
| `GET /<index>/_stats?level=shards`                                            | `elastic es indices stats --index '<index>' --level 'shards'`                                                               |
| `GET /_cat/count/logs-2025-01-*?h=count`                                      | `elastic stack es cat count --index 'logs-2025-01-*' --h 'count'`                                                           |
| `GET /_cat/count/my-index-v1?h=count`                                         | `elastic stack es cat count --index 'my-index-v1' --h 'count'`                                                              |
| `GET /_cat/count/my-index-v2?h=count`                                         | `elastic stack es cat count --index 'my-index-v2' --h 'count'`                                                              |
| `GET /_cat/count/{dest}?h=count`                                              | `elastic es cat count --index '<dest>' --h 'count'`                                                                         |
| `GET /_cat/count/{index}`                                                     | `elastic es cat count --index '<index>'`                                                                                    |
| `GET /_tasks`                                                                 | `elastic es tasks list`                                                                                                     |
| `GET /_tasks/{task_id}`                                                       | `elastic es tasks get --task-id '<task_id>'`                                                                                |
| `GET /_tasks?actions=*reindex&detailed`                                       | `elastic es tasks list --actions '*reindex' --detailed`                                                                     |
| `GET /{index}/_count`                                                         | `elastic es count --index '<index>'`                                                                                        |
| `GET /{index}/_search?size=10`                                                | `elastic es search --index '<index>' --size '10'`                                                                           |
| `GET /{source}/_mapping`                                                      | `elastic es indices get-mapping --index '<source>'`                                                                         |
| `POST /_aliases`                                                              | `elastic es indices update-aliases --input-file '<aliases.json>'`                                                           |
| `POST /_reindex`                                                              | `elastic es reindex --input-file '<reindex.json>'`                                                                          |
| `POST /_reindex/{task_id}/_rethrottle?requests_per_second=N`                  | `elastic es reindex-rethrottle --task-id '<task_id>' --requests-per-second '<N>'`                                           |
| `POST /_reindex?scroll=2h&wait_for_completion=false`                          | `elastic es reindex --scroll '2h' --wait-for-completion 'false' --input-file '<reindex.json>'`                              |
| `POST /_reindex?slices=auto&requests_per_second=2000`                         | `elastic es reindex --slices 'auto' --requests-per-second '2000' --input-file '<reindex.json>'`                             |
| `POST /_reindex?wait_for_completion=false`                                    | `elastic es reindex --wait-for-completion false --source '<json>' --dest '<json>'`                                          |
| `POST /_reindex?wait_for_completion=false&slices=auto`                        | `elastic es reindex --wait-for-completion 'false' --slices 'auto' --input-file '<reindex.json>'`                            |
| `POST /_reindex?wait_for_completion=false&slices=auto&requests_per_second=-1` | `elastic es reindex --wait-for-completion 'false' --slices 'auto' --requests-per-second '-1' --input-file '<reindex.json>'` |
| `POST /_tasks/<task_id>/_cancel`                                              | `elastic stack es tasks cancel --task-id '<task_id>'`                                                                       |
| `POST /my-large-index-v2/_forcemerge?max_num_segments=1`                      | `elastic es indices forcemerge --index 'my-large-index-v2' --max-num-segments '1'`                                          |
| `PUT /_cluster/settings`                                                      | `elastic es cluster put-settings --input-file '<settings.json>'`                                                            |
| `PUT /_data_stream/<destination-data-stream-name>`                            | `elastic stack es indices create-data-stream --name '<destination-data-stream-name>'`                                       |
| `PUT /_ingest/pipeline/my-enrich-pipeline`                                    | `elastic es ingest put-pipeline --id 'my-enrich-pipeline' --input-file '<pipeline.json>'`                                   |
| `PUT /my-index-v2`                                                            | `elastic es indices create --index 'my-index-v2' --input-file '<index.json>'`                                               |
| `PUT /my-index-v2/_settings`                                                  | `elastic es indices put-settings --index 'my-index-v2' --input-file '<settings.json>'`                                      |
| `PUT /my-large-index-v2`                                                      | `elastic es indices create --index 'my-large-index-v2' --input-file '<index.json>'`                                         |
| `PUT /my-large-index-v2/_settings`                                            | `elastic es indices put-settings --index 'my-large-index-v2' --input-file '<settings.json>'`                                |
| `PUT /{dest}`                                                                 | `elastic es indices create --index '<dest>' --input-file '<index.json>'`                                                    |
| `PUT /{dest}/_settings`                                                       | `elastic es indices put-settings --index '<dest>' --input-file '<settings.json>'`                                           |
