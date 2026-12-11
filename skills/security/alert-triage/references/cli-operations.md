# CLI Operations

| HTTP API (shorthand)            | `elastic` CLI command                                 |
| ------------------------------- | ----------------------------------------------------- |
| `POST /_query`                  | `elastic es esql query --format tsv --query '<esql>'` |
| `GET /_resolve/index/{pattern}` | `elastic es indices resolve-index --name '<pattern>'` |

This skill is read-only. Acknowledgement and case management operations are deliberately not bound here — use the
**security-alert-analysis** skill for those operations.
