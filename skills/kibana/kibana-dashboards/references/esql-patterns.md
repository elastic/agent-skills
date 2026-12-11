# ES|QL Patterns for Dashboard Panels

**Time series bucket** (dashboard time picker injects `?_tstart` / `?_tend`):

```esql
FROM logs*
| WHERE @timestamp <= ?_tend AND @timestamp > ?_tstart
| STATS count = COUNT() BY BUCKET(@timestamp, 75, ?_tstart, ?_tend)
```

See [Chart Types Reference](chart-types-reference.md) for axis and layer details.

**Time series data stream (TSDS) xy chart.** `TS` queries accept the same `BUCKET` pattern, so the chart binds the time
axis the same way:

```esql
TS metrics-otel-default
| WHERE @timestamp <= ?_tend AND @timestamp > ?_tstart AND attributes.device != "lo"
| STATS `Throughput` = SUM(RATE(metrics.system.network.io)) BY BUCKET(@timestamp, 75, ?_tstart, ?_tend), attributes.direction
```

**Metric with trend background.** The API copies the query into a hidden trendline layer and adds its own time bucket.
On a `TS` source do not add `BUCKET` yourself and do not `KEEP` after `STATS`; on a `FROM` source keep the `?_tstart` /
`?_tend` filter, or no trendline is built. Derive values inside `STATS`:

```esql
TS metrics-otel-default
| WHERE attributes.state == "idle"
| STATS `CPU busy` = 1 - AVG(metrics.system.cpu.utilization)
```

**Static reference values** — use `EVAL` in the query, then reference the column:

```esql
FROM logs* | STATS count = COUNT() | EVAL goal = 15000
```
