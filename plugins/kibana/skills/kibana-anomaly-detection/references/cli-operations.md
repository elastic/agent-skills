# CLI Operations

| HTTP API (shorthand)                                                         | `elastic` CLI command                                                                                                                            |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /_ml/anomaly_detectors`                                                 | `elastic es ml get-jobs`                                                                                                                         |
| `GET /_ml/anomaly_detectors/{job_id}`                                        | `elastic es ml get-jobs --job-id '<job_id>'`                                                                                                     |
| `GET /_ml/anomaly_detectors/{job_id}/_stats`                                 | `elastic es ml get-job-stats --job-id '<job_id>'`                                                                                                |
| `GET /_ml/datafeeds/datafeed-rcaeval-ob-cpu`                                 | `elastic es ml get-datafeeds --datafeed-id 'datafeed-rcaeval-ob-cpu'`                                                                            |
| `GET /_ml/datafeeds/datafeed-{job_id}`                                       | `elastic es ml get-datafeeds --datafeed-id 'datafeed-<job_id>'`                                                                                  |
| `GET /_ml/datafeeds/datafeed-{job_id}/_stats`                                | `elastic es ml get-datafeed-stats --datafeed-id 'datafeed-<job_id>'`                                                                             |
| `GET /logs-*/_mapping`                                                       | `elastic es indices get-mapping --index 'logs-*'`                                                                                                |
| `GET /{index}/_mapping`                                                      | `elastic es indices get-mapping --index '<index>'`                                                                                               |
| `POST /.ml-annotations-*/_search`                                            | `elastic es search --index '.ml-annotations-*' --input-file '<search-body.json>'`                                                                |
| `POST /.ml-anomalies-*/_search`                                              | `elastic es search --index '.ml-anomalies-*' --input-file '<search-body.json>'`                                                                  |
| `POST /.ml-notifications-*/_search`                                          | `elastic es search --index '.ml-notifications-*' --input-file '<search-body.json>'`                                                              |
| `POST /_ml/anomaly_detectors/<job_id>/_forecast`                             | `elastic es ml forecast --job-id '<job_id>'`                                                                                                     |
| `POST /_ml/anomaly_detectors/_estimate_model_memory`                         | `elastic es ml estimate-model-memory --analysis-config '<json>'`                                                                                 |
| `POST /_ml/anomaly_detectors/rare-login-usernames/_open`                     | `elastic es ml open-job --job-id 'rare-login-usernames'`                                                                                         |
| `POST /_ml/anomaly_detectors/{job_id}/_close`                                | `elastic es ml close-job --job-id '<job_id>'`                                                                                                    |
| `POST /_ml/anomaly_detectors/{job_id}/_open`                                 | `elastic es ml open-job --job-id '<job_id>'`                                                                                                     |
| `POST /_ml/anomaly_detectors/{job_id}/_update`                               | `elastic es ml update-job --job-id '<job_id>' --analysis-limits '<json>'`                                                                        |
| `POST /_ml/anomaly_detectors/{job_id}/model_snapshots/{snapshot_id}/_revert` | `elastic es ml revert-model-snapshot --job-id '<job_id>' --snapshot-id '<snapshot_id>'`                                                          |
| `POST /_ml/datafeeds/datafeed-rare-login-usernames/_start`                   | `elastic es ml start-datafeed --datafeed-id 'datafeed-rare-login-usernames'`                                                                     |
| `POST /_ml/datafeeds/datafeed-revenue_over_users_api/_start`                 | `elastic stack es ml start-datafeed --datafeed-id 'datafeed-revenue_over_users_api' --start '2024-01-01T00:00:00Z' --end '2024-03-01T00:00:00Z'` |
| `POST /_ml/datafeeds/datafeed-{job_id}/_preview`                             | `elastic es ml preview-datafeed --datafeed-id 'datafeed-<job_id>'`                                                                               |
| `POST /_ml/datafeeds/datafeed-{job_id}/_start`                               | `elastic es ml start-datafeed --datafeed-id 'datafeed-<job_id>'`                                                                                 |
| `POST /_ml/datafeeds/datafeed-{job_id}/_stop`                                | `elastic es ml stop-datafeed --datafeed-id 'datafeed-<job_id>'`                                                                                  |
| `POST /_ml/datafeeds/datafeed-{job_id}/_update`                              | `elastic es ml update-datafeed --datafeed-id 'datafeed-<job_id>' --input-file '<update-body.json>'`                                              |
| `POST /{index}/_search`                                                      | `elastic es search --index '<index>' --input-file '<search-body.json>'`                                                                          |
| `PUT /_ml/anomaly_detectors/rare-login-usernames`                            | `elastic es ml put-job --job-id 'rare-login-usernames' --input-file '<put-job.json>'`                                                            |
| `PUT /_ml/anomaly_detectors/{job_id}`                                        | `elastic es ml put-job --job-id '<job_id>' --input-file '<job-body.json>'`                                                                       |
| `PUT /_ml/datafeeds/datafeed-rare-login-usernames`                           | `elastic es ml put-datafeed --datafeed-id 'datafeed-rare-login-usernames' --input-file '<put-datafeed.json>'`                                    |
| `PUT /_ml/datafeeds/datafeed-{job_id}`                                       | `elastic es ml put-datafeed --datafeed-id 'datafeed-<job_id>' --input-file '<datafeed-body.json>'`                                               |

Search body shapes for each `result_type` and troubleshooting queries are documented in
[references/investigation-queries.md](investigation-queries.md) and
[references/troubleshooting-reference.md](troubleshooting-reference.md).
