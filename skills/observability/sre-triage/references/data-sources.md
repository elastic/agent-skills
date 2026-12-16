# Data Sources and ES|QL Feature Availability

Index patterns the triage recipes read, and the ES|QL features that need a newer cluster than the skill's 8.11 base
floor.

## Data sources

OTel-native data streams, verified against Elasticsearch 9.6.0:

| Data                          | Index pattern                                                                                               |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Traces (spans, transactions)  | `traces-*.otel-*`; classic Elastic APM agent ingest also lands in `traces*apm*`                             |
| Logs                          | `logs-*.otel-*`                                                                                             |
| Raw metrics                   | `metrics-*.otel-*`; classic APM agent ingest also lands in `metrics*apm*`                                   |
| Service inventory (1m rollup) | `metrics-service_summary.1m.otel-*`                                                                         |
| Transaction rollups (1m)      | `metrics-service_transaction.1m.otel-*`, `metrics-transaction.1m.otel-*`                                    |
| Dependency rollups (1m)       | `metrics-service_destination.1m.otel-*`                                                                     |
| Kubernetes                    | `metrics-kubeletstatsreceiver.otel-*`, `metrics-k8sclusterreceiver.otel-*`, `logs-k8seventsreceiver.otel-*` |
| Host (VM, bare metal)         | `metrics-hostmetricsreceiver.otel-*`; the Elastic Agent system integration lands in `metrics-system.*`      |

`service.name` is populated on traces, metrics, and logs, so it is the join key across all three. Use flat OTel field
paths in ES|QL (`k8s.pod.name`, not `resource.attributes.k8s.pod.name`). When analyzing OTel application metrics, the
ES|QL `TS` (time series) command gives more efficient metric queries. It is GA on Serverless; on Stack it is preview in
9.2 and GA in 9.4, so below 9.4 use `FROM` with `BUCKET` instead. `TS` also rejects `COUNT(*)` — count a field instead.

The recipes in this skill and its references are written against the OTel-native streams above. A service instrumented
with the classic Elastic APM agent ships to `traces-apm*` and `metrics-apm*` under different field names
(`transaction.duration.us`, `event.outcome`), so these recipes return no rows for it. An empty result on a service that
is otherwise clearly alive is therefore a scope boundary, not evidence of an outage: check which index family the
service actually writes (`GET /_cat/indices`) and report the ingest path rather than concluding from silence.

## ES|QL feature availability

Three features this skill uses are newer than its 8.11 base floor. Check `GET /` before relying on them:
`build_flavor: "serverless"` means all three are available; otherwise compare `version.number` against the Stack column.
Never report "no data" when the real answer is that the query did not run — say which feature was unavailable and use
the fallback.

| Feature      | Serverless | Stack                    | Licence      | Used by                                          | Fallback                                                                  |
| ------------ | ---------- | ------------------------ | ------------ | ------------------------------------------------ | ------------------------------------------------------------------------- |
| `FORK`       | GA         | preview 9.1-9.3, GA 9.4+ | any          | The log funnel, and the subpopulation comparison | Run each branch as a separate query and combine the results yourself      |
| `CATEGORIZE` | GA         | preview 9.0, GA 9.1      | **Platinum** | Message categorization inside the log funnel     | Group by a truncated message prefix, or funnel on structured error fields |
| `TS`         | GA         | preview 9.2, GA 9.4      | any          | OTel application metric queries                  | `FROM` with `BUCKET` over the same data stream                            |

The Platinum requirement on `CATEGORIZE` is not a version check. A 9.6 Stack cluster on a Basic or Gold licence fails it
exactly as an 8.11 cluster fails `FORK`, and the error names the licence rather than the syntax. On Serverless the
function is GA with no separate licence gate.
