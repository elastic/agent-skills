# CLI Operations

| HTTP API (shorthand)                                         | `elastic` CLI command                                                                                             |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `GET kbn:/api/context_engine/ai_index`                       | `elastic kb context-engine get-context-engine-ai-index`                                                           |
| `GET kbn:/api/context_engine/ai_index/{aiIndexId}/_describe` | `elastic kb context-engine get-context-engine-ai-index-aiindexid-describe --ai-index-id '<id>'`                   |
| `POST kbn:/api/context_engine/ai_index/_query`               | `elastic kb context-engine post-context-engine-ai-index-query --query '<esql>' [--params '<json>'] [--limit <n>]` |
| `GET kbn:/api/context_engine/ai_index/{aiIndexId}`           | `elastic kb context-engine get-context-engine-ai-index-aiindexid --ai-index-id '<id>'`                            |
