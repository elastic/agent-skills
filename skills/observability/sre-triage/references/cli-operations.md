# CLI Operations

| HTTP API (shorthand)                                                                                       | `elastic` CLI command                                                                                                               |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `GET /`                                                                                                    | `elastic es info`                                                                                                                   |
| `GET /_cat/indices`                                                                                        | `elastic es cat indices`                                                                                                            |
| `GET /_field_caps`                                                                                         | `elastic es field-caps --index '<index>' --fields '<fields>'`                                                                       |
| `GET /_ml/anomaly_detectors`                                                                               | `elastic es ml get-jobs`                                                                                                            |
| `GET /_ml/anomaly_detectors/_stats`                                                                        | `elastic es ml get-job-stats`                                                                                                       |
| `GET /_ml/anomaly_detectors/{id}/results/records`                                                          | `elastic es ml get-records --job-id '<id>'`                                                                                         |
| `GET /_resolve/index/metrics-system.*`                                                                     | `elastic es indices resolve-index --name 'metrics-system.*'`                                                                        |
| `GET /_resolve/index/metrics-system.*,metrics-hostmetricsreceiver.*`                                       | `elastic es indices resolve-index --name 'metrics-system.*,metrics-hostmetricsreceiver.*'`                                          |
| `GET /_resolve/index/{pattern}`                                                                            | `elastic es indices resolve-index --name '<pattern>'`                                                                               |
| `GET /logs-*/_field_caps?fields=body.text,message,error.message,error.exception.message,exception.message` | `elastic stack es field-caps --index 'logs-*' --fields 'body.text,message,error.message,error.exception.message,exception.message'` |
| `GET kbn:/api/alerting/rule/{id}`                                                                          | `elastic kb alerting get-alerting-rule-id --id '<id>'`                                                                              |
| `GET kbn:/api/alerting/rules/_find`                                                                        | `elastic kb alerting get-alerting-rules-find --filter '<filter>'`                                                                   |
| `GET kbn:/api/apm/services/{serviceName}/annotation/search`                                                | `elastic kb apm-annotations get-annotation --service-name '<service>' --environment '<env>' --start '<iso8601>' --end '<iso8601>'`  |
| `GET kbn:/s/{space_id}/api/observability/slos`                                                             | `elastic kb slo find-slos-op --space-id '<space_id>' --kql-query '<kql>'`                                                           |
| `GET kbn:/s/{space_id}/api/observability/slos/{id}`                                                        | `elastic kb slo get-slo-op --space-id '<space_id>' --slo-id '<id>'`                                                                 |
| `POST /_query`                                                                                             | `elastic es esql query --format tsv --query '<esql>'`                                                                               |

The SLO find command takes a KQL query string because that is the API's contract; it is not an exception to the ES|QL
rule for data queries.

The annotation search route rejects a request that omits `environment`, so pass `ENVIRONMENT_ALL` when the service's
environment is not known. Only the search direction is in scope: this skill is read-only, so the companion
create-annotation operation is deliberately not bound.

The SLO commands in published `@elastic/cli@0.7.0` require `--space-id`; use the current Kibana space ID, or `default`
for the default space. Pass the SLO identifier with `--slo-id`.
