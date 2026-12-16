# MCP Operations

| HTTP API (shorthand)                         | MCP tool invocation                                                                                                                                  |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /`                                      | `execute_read({"target":"elasticsearch","api":"info","project_id":"<project-id>"})`                                                                  |
| `GET /_ml/anomaly_detectors`                 | `execute_read({"target":"elasticsearch","api":"ml.get_jobs","project_id":"<project-id>"})`                                                           |
| `GET /_ml/anomaly_detectors/{job_id}`        | `execute_read({"target":"elasticsearch","api":"ml.get_jobs","project_id":"<project-id>","arguments":{"path":{"job_id":"<job_id>"}}})`                |
| `GET /_ml/anomaly_detectors/{job_id}/_stats` | `execute_read({"target":"elasticsearch","api":"ml.get_job_stats","project_id":"<project-id>","arguments":{"path":{"job_id":"<job_id>"}}})`           |
| `POST /.ml-anomalies-*/_search`              | `execute_read({"target":"elasticsearch","api":"search","project_id":"<project-id>","arguments":{"path":{"index":".ml-anomalies-*"},"body":<body>}})` |

## Notes

- Replace `<body>` with the JSON request body the step gives, as a JSON object rather than a string or a file name.
- Leave out `body`, or any other argument, when the step gives no value for it.
- Query body shapes for each `result_type` (`record`, `influencer`, `model_plot`, `category_definition`) are documented
  in [references/explainer-reference.md](explainer-reference.md).
