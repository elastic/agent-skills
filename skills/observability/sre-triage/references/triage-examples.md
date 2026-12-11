# Triage Examples

Worked triage requests showing how the signal hierarchy, localization, and log funnel apply to common questions.

**"Why is the frontend slow?"** — compare p95 and p99 for the current window against the previous window of equal
length. If service-level latency rose while per-destination latency in `metrics-service_destination.1m.otel-*` is flat,
the added time is inside the service; if one destination's average response time rose in step with it, the dependency is
the cause and the frontend is a victim.

**"Only some checkout requests fail"** — run the subpopulation comparison: failure rate grouped by `service.version`,
`k8s.pod.name`, `host.name`, and `cloud.region` alongside the overall failure rate. An attribute value whose failure
rate is several times the overall rate, on a volume large enough to matter, is the correlated attribute. On live data,
grouping frontend server spans by route showed a 3.8% slow rate for `POST` against a 0.9% overall rate — a 4x lift that
localizes the problem to write paths.

**"The cart service logs look bad"** — run the funnel over `logs-*.otel-*` scoped to `service.name == "cart"`: get
trend, total, samples, and message categorization in one `FORK`, then add `NOT ... LIKE` exclusions for each dominant
pattern and re-run with the full accumulated filter until fewer than 20 patterns remain. High log volume alone is not a
health verdict — check the golden signals before calling the service degraded.

**"Is the payment service's upstream healthy?"** — query `metrics-service_destination.1m.otel-*` for it. Zero rows means
the service does not emit dependency metrics. Report that dependency data is unavailable for this service and give the
verdict from the signals that do exist; do not report the upstreams as healthy.

**"An alert fired on api-gateway"** — fetch the enabled rules with no server-side narrowing, then match in memory on
`params.serviceName == "api-gateway"` **and** on rules with no `params.serviceName`, reading `execution_status.status`
to see which are firing. Read the firing rule's threshold from `GET kbn:/api/alerting/rule/{id}`, then query the same
metric over the same window in ES|QL to confirm the rule is describing a real change rather than a threshold that is set
too tight.
