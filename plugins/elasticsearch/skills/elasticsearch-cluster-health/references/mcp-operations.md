# MCP Operations

| HTTP API (shorthand)                                                    | MCP tool invocation                                                                                                                     |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /_cat/allocation`                                                  | Gap: `cat.allocation` is not public on Elastic Cloud Serverless (visibility: private), so mcp.elastic.co does not serve it.             |
| `GET /_cat/recovery`                                                    | Gap: `cat.recovery` is not public on Elastic Cloud Serverless (visibility: private), so mcp.elastic.co does not serve it.               |
| `GET /_cat/shards/{index}?h=index,shard,prirep,state,unassigned.reason` | Gap: `cat.shards` is not public on Elastic Cloud Serverless (visibility: private), so mcp.elastic.co does not serve it.                 |
| `GET /_cluster/health`                                                  | Gap: `cluster.health` is not public on Elastic Cloud Serverless (visibility: private), so mcp.elastic.co does not serve it.             |
| `GET /_cluster/health?level=indices`                                    | Gap: `cluster.health` is not public on Elastic Cloud Serverless (visibility: private), so mcp.elastic.co does not serve it.             |
| `POST /_cluster/allocation/explain`                                     | Gap: `cluster.allocation_explain` is not public on Elastic Cloud Serverless (visibility: private), so mcp.elastic.co does not serve it. |
| `POST /_cluster/reroute`                                                | Gap: `cluster.reroute` is not public on Elastic Cloud Serverless (visibility: private), so mcp.elastic.co does not serve it.            |

## Notes

- Every operation this skill cites is a gap: Elastic Cloud Serverless manages shard allocation and does not expose the
  cluster health, allocation, or shard APIs. Tell the user this triage needs a cluster the `elastic` CLI can reach.
