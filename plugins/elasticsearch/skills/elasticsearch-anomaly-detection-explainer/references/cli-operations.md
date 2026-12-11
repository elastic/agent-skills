# CLI Operations

| HTTP API (shorthand)                         | `elastic` CLI command                                                           |
| -------------------------------------------- | ------------------------------------------------------------------------------- |
| `GET /`                                      | `elastic es info`                                                               |
| `GET /_ml/anomaly_detectors`                 | `elastic es ml get-jobs`                                                        |
| `GET /_ml/anomaly_detectors/{job_id}`        | `elastic es ml get-jobs --job-id '<job_id>'`                                    |
| `GET /_ml/anomaly_detectors/{job_id}/_stats` | `elastic es ml get-job-stats --job-id '<job_id>'`                               |
| `POST /.ml-anomalies-*/_search`              | `elastic es search --index '.ml-anomalies-*' --input-file '<search-body.json>'` |

Query body shapes for each `result_type` (`record`, `influencer`, `model_plot`, `category_definition`) are documented in
[references/explainer-reference.md](explainer-reference.md).
