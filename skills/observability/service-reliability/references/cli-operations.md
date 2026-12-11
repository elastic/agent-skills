# CLI Operations

| HTTP API (shorthand)                                             | `elastic` CLI command                                                                           |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `DELETE kbn:/s/{space_id}/api/observability/slos/{id}`           | `elastic kb slo delete-slo-op --space-id '<space_id>' --slo-id '<id>'`                          |
| `GET /<index>/_mapping`                                          | `elastic es indices get-mapping --index '<index>'`                                              |
| `GET /_field_caps`                                               | `elastic es field-caps --index '<index>' --fields '<fields>'`                                   |
| `GET /_ml/anomaly_detectors`                                     | `elastic es ml get-jobs`                                                                        |
| `GET /_resolve/index/<pattern>`                                  | `elastic es indices resolve-index --name '<pattern>'`                                           |
| `GET /_resolve/index/metrics-apm*`                               | `elastic es indices resolve-index --name 'metrics-apm*'`                                        |
| `GET kbn:/api/alerting/rules/_find`                              | `elastic kb alerting get-alerting-rules-find --filter '<kql>'`                                  |
| `GET kbn:/s/{space_id}/api/observability/slos`                   | `elastic kb slo find-slos-op --space-id '<space_id>' --kql-query '<kql>'`                       |
| `GET kbn:/s/{space_id}/internal/observability/slos/_definitions` | `elastic kb slo get-definitions-op --space-id '<space_id>'`                                     |
| `GET kbn:/s/{space_id}/api/observability/slos/{id}`              | `elastic kb slo get-slo-op --space-id '<space_id>' --slo-id '<id>'`                             |
| `GET kbn:/api/synthetics/monitors`                               | Gap: no CLI binding — see CLI gaps below.                                                       |
| `POST /_query`                                                   | `elastic es esql query --format tsv --query '<esql>'`                                           |
| `POST kbn:/api/alerting/rule/{id}`                               | `elastic kb alerting post-alerting-rule-id --id '<id>' --input-file '<json>'`                   |
| `POST kbn:/api/alerting/rule/{id}/_disable`                      | `elastic kb alerting post-alerting-rule-id-disable --id '<id>'`                                 |
| `POST kbn:/api/alerting/rule/{id}/snooze_schedule`               | `elastic kb alerting post-alerting-rule-id-snooze-schedule --id '<id>' --input-file '<json>'`   |
| `POST kbn:/api/maintenance_window`                               | `elastic kb maintenance-window post-maintenance-window --title '<title>' --input-file '<json>'` |
| `POST kbn:/s/{space_id}/api/observability/slos`                  | `elastic kb slo create-slo-op --space-id '<space_id>' --input-file '<json>'`                    |
| `POST kbn:/s/{space_id}/api/observability/slos/{id}/_reset`      | `elastic kb slo reset-slo-op --space-id '<space_id>' --slo-id '<id>'`                           |
| `POST kbn:/s/{space_id}/api/observability/slos/{id}/disable`     | `elastic kb slo disable-slo-op --space-id '<space_id>' --slo-id '<id>'`                         |
| `POST kbn:/s/{space_id}/api/observability/slos/{id}/enable`      | `elastic kb slo enable-slo-op --space-id '<space_id>' --slo-id '<id>'`                          |
| `POST kbn:/api/synthetics/monitors`                              | Gap: no CLI binding — see CLI gaps below.                                                       |
| `PUT kbn:/s/{space_id}/api/observability/slos/{id}`              | `elastic kb slo update-slo-op --space-id '<space_id>' --slo-id '<id>' --input-file '<json>'`    |

**CLI gaps.** As of `elastic` CLI 0.2.0 there is no binding for the Synthetics monitor management API — the `stack kb`
namespace exposes no synthetics commands. The HTTP shorthand above is still the correct contract and remains portable,
so keep using it when describing what must happen, but do not invent a CLI invocation for it. Create and edit monitors
through the Synthetics app in Kibana, through a Synthetics project, or by calling the Kibana API directly from tooling
that already holds credentials. Everything else in this skill, including the burn-rate rule and every SLO operation, has
a working CLI binding.

The SLO commands in published `@elastic/cli@0.7.0` require `--space-id`; use the current Kibana space ID, or `default`
for the default space. Pass the SLO identifier with `--slo-id`.

For SLO create and update, `<json>` contains the request-body fields at the top level, as described in
[slo-api-schemas.md](slo-api-schemas.md). Supply all required creation fields, including `name`, `description`,
`indicator`, `timeWindow`, `budgetingMethod`, and `objective`.
