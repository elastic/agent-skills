# CLI Operations

| HTTP API (shorthand)                                                  | `elastic` CLI command                                                                                                                                         |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DELETE kbn:/api/alerting/rule/{id}`                                  | `elastic kb alerting delete-alerting-rule-id --id '<id>'`                                                                                                     |
| `DELETE kbn:/api/alerting/rule/{ruleId}/snooze_schedule/{scheduleId}` | `elastic kb alerting delete-alerting-rule-ruleid-snooze-schedule-scheduleid --rule-id '<ruleId>' --schedule-id '<scheduleId>'`                                |
| `DELETE kbn:/api/alerting/v2/action_policies/{id}`                    | `elastic kb alerting-v2 delete-alerting-v2-action-policies-id --id '<id>'`                                                                                    |
| `DELETE kbn:/api/alerting/v2/rules/{id}`                              | `elastic kb alerting-v2 delete-alerting-v2-rules-id --id '<id>'`                                                                                              |
| `GET /_license`                                                       | `elastic es license get`                                                                                                                                      |
| `GET kbn:/api/actions/connector/{id}`                                 | `elastic kb connectors get-actions-connector-id --id '<id>'`                                                                                                  |
| `GET kbn:/api/alerting/rule/cpu-web`                                  | `elastic stack kb alerting get-alerting-rule-id --id 'cpu-web'`                                                                                               |
| `GET kbn:/api/alerting/rule/{id}`                                     | `elastic kb alerting get-alerting-rule-id --id '<id>'`                                                                                                        |
| `GET kbn:/api/alerting/rules/_find`                                   | `elastic kb alerting get-alerting-rules-find`                                                                                                                 |
| `GET kbn:/api/alerting/v2/action_policies`                            | Gap: published `@elastic/cli@0.7.0` has no action-policy list command; see the note below.                                                                    |
| `GET kbn:/api/alerting/v2/action_policies/{id}`                       | `elastic kb alerting-v2 get-alerting-v2-action-policies-id --id '<id>'`                                                                                       |
| `GET kbn:/api/alerting/v2/rules`                                      | `elastic stack kb alerting-v2 get-alerting-v2-rules`                                                                                                          |
| `GET kbn:/api/alerting/v2/rules/cpu-web`                              | `elastic stack kb alerting-v2 get-alerting-v2-rules-id --id 'cpu-web'`                                                                                        |
| `GET kbn:/api/alerting/v2/rules/{id}`                                 | `elastic kb alerting-v2 get-alerting-v2-rules-id --id '<id>'`                                                                                                 |
| `GET kbn:/api/status`                                                 | `elastic kb system get-status`                                                                                                                                |
| `GET kbn:/api/workflows/connectors`                                   | `elastic kb workflows get-workflows-connectors`                                                                                                               |
| `GET kbn:/api/workflows/executions/{executionId}`                     | `elastic kb workflows get-workflows-executions-executionid --execution-id '<id>'`                                                                             |
| `GET kbn:/api/workflows/executions/{executionId}/logs`                | `elastic kb workflows get-workflows-executions-executionid-logs --execution-id '<id>'`                                                                        |
| `GET kbn:/api/workflows/schema`                                       | `elastic kb workflows get-workflows-schema --loose false`                                                                                                     |
| `GET kbn:/api/workflows/workflow/{id}`                                | `elastic kb workflows get-workflows-workflow-id --id '<id>'`                                                                                                  |
| `PATCH kbn:/api/alerting/v2/action_policies/{id}`                     | `elastic kb alerting-v2 patch-alerting-v2-action-policies-id --id '<id>' --input-file '<patch.json>'`                                                         |
| `PATCH kbn:/api/alerting/v2/rules/{id}`                               | `elastic kb alerting-v2 patch-alerting-v2-rules-id --id '<id>' --input-file '<patch.json>'`                                                                   |
| `POST /_query`                                                        | `elastic es esql query --query '<esql>'`                                                                                                                      |
| `POST kbn:/api/alerting/rule/{id}`                                    | `elastic kb alerting post-alerting-rule-id --id '<id>' --name '<name>' --rule-type-id '<type>' --consumer '<consumer>' --schedule '<json>' --params '<json>'` |
| `POST kbn:/api/alerting/rule/{id}/_disable`                           | `elastic kb alerting post-alerting-rule-id-disable --id '<id>'`                                                                                               |
| `POST kbn:/api/alerting/rule/{id}/_enable`                            | `elastic kb alerting post-alerting-rule-id-enable --id '<id>'`                                                                                                |
| `POST kbn:/api/alerting/rule/{id}/_mute_all`                          | `elastic kb alerting post-alerting-rule-id-mute-all --id '<id>'`                                                                                              |
| `POST kbn:/api/alerting/rule/{id}/_unmute_all`                        | `elastic kb alerting post-alerting-rule-id-unmute-all --id '<id>'`                                                                                            |
| `POST kbn:/api/alerting/rule/{id}/_update_api_key`                    | `elastic kb alerting post-alerting-rule-id-update-api-key --id '<id>'`                                                                                        |
| `POST kbn:/api/alerting/rule/{id}/snooze_schedule`                    | `elastic kb alerting post-alerting-rule-id-snooze-schedule --id '<id>' --schedule '<json>'`                                                                   |
| `POST kbn:/api/alerting/rule/{rule_id}/alert/{alert_id}/_mute`        | `elastic kb alerting post-alerting-rule-rule-id-alert-alert-id-mute --rule-id '<rule_id>' --alert-id '<alert_id>'`                                            |
| `POST kbn:/api/alerting/rule/{rule_id}/alert/{alert_id}/_unmute`      | `elastic kb alerting post-alerting-rule-rule-id-alert-alert-id-unmute --rule-id '<rule_id>' --alert-id '<alert_id>'`                                          |
| `POST kbn:/api/alerting/v2/action_policies`                           | `elastic kb alerting-v2 post-alerting-v2-action-policies --input-file '<policy.json>'`                                                                        |
| `POST kbn:/api/alerting/v2/action_policies/_bulk_delete`              | `elastic kb alerting-v2 post-alerting-v2-action-policies-bulk-delete --input-file '<ids.json>'`                                                               |
| `POST kbn:/api/alerting/v2/action_policies/_bulk_disable`             | `elastic kb alerting-v2 post-alerting-v2-action-policies-bulk-disable --input-file '<ids.json>'`                                                              |
| `POST kbn:/api/alerting/v2/action_policies/_bulk_enable`              | `elastic kb alerting-v2 post-alerting-v2-action-policies-bulk-enable --input-file '<ids.json>'`                                                               |
| `POST kbn:/api/alerting/v2/action_policies/_bulk_snooze`              | `elastic kb alerting-v2 post-alerting-v2-action-policies-bulk-snooze --input-file '<ids-and-snooze.json>'`                                                    |
| `POST kbn:/api/alerting/v2/action_policies/_bulk_unsnooze`            | `elastic kb alerting-v2 post-alerting-v2-action-policies-bulk-unsnooze --input-file '<ids.json>'`                                                             |
| `POST kbn:/api/alerting/v2/action_policies/_bulk_update_api_key`      | `elastic kb alerting-v2 post-alerting-v2-action-policies-bulk-update-api-key --input-file '<ids.json>'`                                                       |
| `POST kbn:/api/alerting/v2/action_policies/{id}/_disable`             | `elastic kb alerting-v2 post-alerting-v2-action-policies-id-disable --id '<id>'`                                                                              |
| `POST kbn:/api/alerting/v2/action_policies/{id}/_enable`              | `elastic kb alerting-v2 post-alerting-v2-action-policies-id-enable --id '<id>'`                                                                               |
| `POST kbn:/api/alerting/v2/action_policies/{id}/_snooze`              | `elastic kb alerting-v2 post-alerting-v2-action-policies-id-snooze --id '<id>' --input-file '<snooze.json>'`                                                  |
| `POST kbn:/api/alerting/v2/action_policies/{id}/_unsnooze`            | `elastic kb alerting-v2 post-alerting-v2-action-policies-id-unsnooze --id '<id>'`                                                                             |
| `POST kbn:/api/alerting/v2/action_policies/{id}/_update_api_key`      | `elastic kb alerting-v2 post-alerting-v2-action-policies-id-update-api-key --id '<id>'`                                                                       |
| `POST kbn:/api/alerting/v2/rules`                                     | `elastic kb alerting-v2 post-alerting-v2-rules --input-file '<rule.json>'`                                                                                    |
| `POST kbn:/api/alerting/v2/rules/_bulk_enable`                        | `elastic kb alerting-v2 post-alerting-v2-rules-bulk-enable --input-file '<ids.json>'`                                                                         |
| `POST kbn:/api/alerting/v2/rules/{id}/_disable`                       | `elastic kb alerting-v2 post-alerting-v2-rules-id-disable --id '<id>'`                                                                                        |
| `POST kbn:/api/alerting/v2/rules/{id}/_enable`                        | `elastic kb alerting-v2 post-alerting-v2-rules-id-enable --id '<id>'`                                                                                         |
| `POST kbn:/api/workflows/test`                                        | `elastic kb workflows post-workflows-test --input-file '<test.json>'`                                                                                         |
| `POST kbn:/api/workflows/workflow`                                    | `elastic kb workflows post-workflows-workflow --input-file '<workflow.json>'`                                                                                 |
| `PUT kbn:/api/alerting/rule/{id}`                                     | `elastic kb alerting put-alerting-rule-id --id '<id>' --name '<name>' --schedule '<json>' --params '<json>'`                                                  |
| `PUT kbn:/api/alerting/v2/action_policies/{id}`                       | `elastic kb alerting-v2 put-alerting-v2-action-policies-id --id '<id>' --input-file '<policy.json>'`                                                          |
| `PUT kbn:/api/alerting/v2/rules/{id}`                                 | `elastic kb alerting-v2 put-alerting-v2-rules-id --id '<id>' --input-file '<rule.json>'`                                                                      |
| `PUT kbn:/api/workflows/workflow/{id}`                                | `elastic kb workflows put-workflows-workflow-id --id '<id>' --input-file '<workflow.json>'`                                                                   |

`elastic kb` is shorthand for `elastic stack kb`. Universal Alerting and Workflows write commands take the JSON body
from `--input-file '<path.json>'`. Add `--space '<space_id>'` for a non-default space. If the CLI rejects a command name
from this table, run `elastic kb alerting-v2 --help` (or the matching command group) and use the listed name.

Request files contain the JSON body specified in the corresponding task reference: rule definitions, partial patches,
action policies, snooze schedules, or bulk IDs. Workflow create/update files contain the YAML definition and requested
metadata; workflow test files contain `inputs` and either `workflowId` or `workflowYaml`. Use the list command help for
optional filtering, search, pagination, and sorting flags.

**CLI gap.** Published `@elastic/cli@0.7.0` uses `@elastic/schemas@0.10.0`; its catalog and `alerting-v2 --help` omit
the action-policy list operation. Keep the HTTP operation for a runtime with Kibana API access. The available
`get-alerting-v2-execution-history-action-policies` command lists executions, and `post-alerting-v2-action-policies`
creates a policy; neither substitutes for listing policies.
