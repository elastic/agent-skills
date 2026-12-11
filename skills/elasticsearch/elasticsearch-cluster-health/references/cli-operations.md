# CLI Operations

Replace placeholders with task values. Read command help before executing mutations.

| HTTP API (shorthand)                                                    | `elastic` CLI command                                                                                                              |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `GET /_cat/allocation`                                                  | `elastic es cat allocation`                                                                                                        |
| `GET /_cat/recovery`                                                    | `elastic es cat recovery`                                                                                                          |
| `GET /_cat/shards/{index}?h=index,shard,prirep,state,unassigned.reason` | `elastic es cat shards --index '<index>' --h 'index,shard,prirep,state,unassigned.reason'`                                         |
| `GET /_cluster/health`                                                  | `elastic es cluster health`                                                                                                        |
| `GET /_cluster/health?level=indices`                                    | `elastic es cluster health --level indices`                                                                                        |
| `POST /_cluster/allocation/explain`                                     | `elastic es cluster allocation-explain`<br>`elastic es cluster allocation-explain --index '<index>' --shard '<id>' --primary true` |
| `POST /_cluster/reroute`                                                | `elastic es cluster reroute --input-file '<reroute.json>'`                                                                         |

## Notes

- `POST /_cluster/allocation/explain`: The first invocation lets Elasticsearch select an unassigned shard. The second
  targets a primary; use `--primary false` for a replica. Replace `<id>` with its numeric shard ID.

- `POST /_cluster/reroute`: Operator-only remediation reference: never execute this during the skill's read-only triage.
  The file must contain the operator-reviewed `commands` array. Allocating an empty primary destroys the missing shard's
  data and requires explicit acceptance of data loss; prefer recovering the departed node or restoring a snapshot as
  described in the skill.

- `POST /_query`: Shared preamble example. Replace `<esql>` with the task's ES|QL query; it is not a required
  cluster-health triage step.

This skill performs read-only triage. Report remediation for the operator to apply; do not execute reroutes, snapshot
restores, or settings changes. Discovery and schema-inspection operations from the shared preamble are included for
completeness.
