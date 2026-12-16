# CLI Operations

| HTTP API (shorthand)                                                                                                           | `elastic` CLI command                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `DELETE kbn:/api/cases/{caseId}/observables/{observableId}`                                                                    | Gap: the installed cases catalog has no observable update or delete command.                                                                |
| `DELETE kbn:/api/cases?ids=<json-array>`                                                                                       | Gap: `delete-case` exposes no case IDs or input-file option; it cannot target the requested cases.                                          |
| `GET kbn:/api/cases/_find`                                                                                                     | `elastic kb cases find-cases` ¹                                                                                                             |
| `GET kbn:/api/cases/_find?owner=securitySolution&tags=classification:malicious&status=open&sortField=createdAt&sortOrder=desc` | Gap: `find-cases` exposes no query or input-file options for owner, tags, status, or sorting.                                               |
| `GET kbn:/api/cases/alerts/{alertId}`                                                                                          | `elastic kb cases get-cases-by-alert --alert-id '<id>'`                                                                                     |
| `GET kbn:/api/cases/configure`                                                                                                 | `elastic kb cases get-case-configuration`                                                                                                   |
| `GET kbn:/api/cases/configure?owner=<owner>`                                                                                   | Gap: `get-case-configuration` exposes no owner or input-file option.                                                                        |
| `GET kbn:/api/cases/{caseId}`                                                                                                  | `elastic kb cases get-case --case-id '<id>'`                                                                                                |
| `GET kbn:/api/cases/{caseId}/alerts`                                                                                           | `elastic kb cases get-case-alerts --case-id '<id>'`                                                                                         |
| `GET kbn:/api/cases/{caseId}/comments/_find`                                                                                   | `elastic kb cases find-case-comments --case-id '<id>'`                                                                                      |
| `PATCH kbn:/api/cases`                                                                                                         | `elastic kb cases update-case --input-file '<cases.json>'`                                                                                  |
| `PATCH kbn:/api/cases/{caseId}/observables/{observableId}`                                                                     | Gap: the installed cases catalog has no observable update or delete command.                                                                |
| `POST kbn:/api/cases`                                                                                                          | `elastic kb cases create-case --input-file '<case.json>'`                                                                                   |
| `POST kbn:/api/cases/{caseId}/comments`                                                                                        | `elastic kb cases add-case-comment --case-id '<id>' --input-file '<attachment.json>'`                                                       |
| `POST kbn:/api/cases/{caseId}/observables`                                                                                     | Gap: no CLI binding — use HTTP shorthand.                                                                                                   |
| `POST kbn:/internal/cases/{caseId}/attachments/_bulk_create`                                                                   | Gap: the installed cases catalog has no internal bulk attachment command; use the public per-item comment operation described in the skill. |

¹ `find-cases` exposes no filter flags in the current CLI release; for `owner`, `status`, `tags`, `search`, and
pagination, run `GET kbn:/api/cases/_find` with query params via the HTTP transport directly.

`delete-case` exposes no `--ids` flag in the current CLI release; to target specific cases, run
`DELETE kbn:/api/cases?ids=<json-array>` via the HTTP transport directly.

**Internal-only endpoints (no public binding).** Bulk get (`POST kbn:/internal/cases/_bulk_get`), find-similar
(`POST kbn:/internal/cases/{caseId}/_similar`), and bulk attachment
(`POST kbn:/internal/cases/{caseId}/attachments/_bulk_create`) are internal — use the public per-item operations above
instead. Assignee changes and `create_from_template` have no dedicated endpoints: set `assignees` through
`PATCH kbn:/api/cases`, and apply templates by merging `GET kbn:/api/cases/configure` output into the create payload.
