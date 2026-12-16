# Kubernetes OTel fields

Field reference for the OTel Kubernetes receivers: key fields, container-level against pod-level limit utilization, and
fields that are off by default with their fall-backs.

## Key fields

Flat OTel paths work in ES|QL. Prefer the flat form for readability; the nested `resource.attributes.*` form is for raw
log documents only.

| Field                                            | Index                       | What it is                                              |
| ------------------------------------------------ | --------------------------- | ------------------------------------------------------- |
| `k8s.pod.name`                                   | all k8s                     | Pod name                                                |
| `k8s.namespace.name`                             | metrics only                | Namespace. Mapped but **null** on k8seventsreceiver     |
| `attributes.k8s.namespace.name`                  | k8seventsreceiver           | Namespace on events — filter on this form there         |
| `k8s.container.name`                             | all k8s                     | Container within pod                                    |
| `k8s.deployment.name`                            | k8sclusterreceiver + others | Parent deployment                                       |
| `k8s.pod.phase`                                  | k8sclusterreceiver          | Pending=1/Running=2/Succeeded=3/Failed=4/Unknown=5      |
| `k8s.container.restarts`                         | k8sclusterreceiver          | Total container restart count                           |
| `k8s.container.status.last_terminated_reason`    | k8sclusterreceiver          | `OOMKilled`, `Error`, `Completed`, `ContainerCannotRun` |
| `k8s.pod.status_reason`                          | k8sclusterreceiver          | Pod-level reason (`Evicted`, `NodeLost`)                |
| `k8s.container.memory_limit_utilization`         | kubeletstatsreceiver        | 0.0–1.0+ (can exceed 1 transiently before OOM)          |
| `k8s.container.cpu_limit_utilization`            | kubeletstatsreceiver        | 0.0–N (frequently >1 under CFS throttling)              |
| `k8s.pod.memory_limit_utilization`               | kubeletstatsreceiver        | Whole-pod aggregate; see the note below before using it |
| `k8s.pod.cpu_limit_utilization`                  | kubeletstatsreceiver        | Whole-pod aggregate; see the note below before using it |
| `k8s.pod.memory.usage` / `.working_set`          | kubeletstatsreceiver        | Bytes                                                   |
| `k8s.node.condition_memory_pressure`             | k8sclusterreceiver          | 1 = pressure, 0 = ok                                    |
| `k8s.node.condition_ready`                       | k8sclusterreceiver          | 0 = NotReady                                            |
| `k8s.hpa.current_replicas` / `.desired_replicas` | k8sclusterreceiver          | HPA state                                               |
| `attributes.k8s.event.reason`                    | k8seventsreceiver           | Event reason (filter on this)                           |
| `body.text`                                      | k8seventsreceiver / logs    | Event message / log message                             |
| `k8s.object.name`                                | k8seventsreceiver           | involvedObject name (log attribute, use flat form)      |

## Container-level against pod-level limit utilization

Read limit utilization at the **container** level. `k8s.container.cpu_limit_utilization` and
`k8s.container.memory_limit_utilization` are the default; the pod-level pair is a different measurement, not a synonym.

The receiver emits the two families on **separate documents in the same data stream**: pod-level fields appear on
documents that carry no `k8s.container.name`, and container-level fields appear only on documents that do. A
`STATS ... BY k8s.container.name` therefore returns `null` for every pod-level field, and the reverse holds too.
Measured over one hour on a live 9.6.0 cluster: of 42,240 documents without a container name, 360 carried
`k8s.pod.cpu_limit_utilization` and none carried the container field; of 18,240 documents with a container name, 900
carried the container field and none carried the pod field.

Availability differs too. Container-level utilization is emitted for each container that declares the limit, while the
pod-level aggregate requires **every** container in the pod to declare it. Across two live clusters over three hours, no
pod carried the pod-level field without also carrying the container-level one, while 27 pods carried the container-level
field with the pod-level field absent — every one of them a multi-container pod in which only some containers declared
limits. A pod-level throttling check on a sidecar-injected pod silently returns `null`.

| Cluster       | Container level only | Both levels | Neither | Pod level only |
| ------------- | -------------------- | ----------- | ------- | -------------- |
| forge-factory | 18                   | 7           | 44      | 0              |
| k8s-demo      | 9                    | 6           | 40      | 0              |

Use the pod-level fields only when the question is genuinely about the pod as a whole — total consumption against the
sum of its containers' limits — and only after confirming they are populated. **observability-sre-triage** applies the
same rule, so the two skills return the same answer for the same pod.

## Field availability

Several fields above are off by default in stock kube-stack collectors and require explicit configuration. Verify
presence with `GET /<index>/_mapping` or `GET /_field_caps` before relying on them; if absent, fall back as noted and
call out the substitution in the synthesis.

| Field                                                              | Why it might be missing                                                                                                       | Fall-back                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `k8s.container.status.last_terminated_reason`                      | Optional metric in k8sclusterreceiver; gated behind `metrics_collected.metadata` config.                                      | Infer from K8s `Killing` / `OOMKilling` events in `logs-k8seventsreceiver.otel-*` and exit codes in app logs.                                                                                                                                                                                                                                                           |
| `k8s.pod.status_reason`                                            | Same — optional metric on k8sclusterreceiver.                                                                                 | Infer from events: `Evicted`, `NodeLost`, `Preempted`.                                                                                                                                                                                                                                                                                                                  |
| `k8s.container.cpu_limit_utilization` / `memory_limit_utilization` | Only emitted for a container that declares the corresponding limit, and only when the kubeletstatsreceiver metric is enabled. | `k8s.pod.cpu.node.utilization` / `k8s.pod.memory.node.utilization` express consumption as a fraction of node capacity and are emitted whether or not limits are declared; or trend absolute `container.cpu.usage` / `container.memory.usage` against a baseline. Both fall-backs live on the pod-level documents, so group by `k8s.pod.name`, not `k8s.container.name`. |
| `k8s.pod.cpu_limit_utilization` / `memory_limit_utilization`       | Requires every container in the pod to declare the limit, so it is absent on most multi-container pods.                       | Use the container-level fields, which are available strictly more often.                                                                                                                                                                                                                                                                                                |
| `k8s.node.condition_memory_pressure`                               | Gated behind k8sclusterreceiver `node_conditions_to_report` (default omits this).                                             | Compare `k8s.node.memory.usage` against `k8s.node.allocatable_memory`, or look for `Evicted` events on the node.                                                                                                                                                                                                                                                        |

If a fall-back is used, note it in the synthesis (for example, `(via memory.usage; limit_utilization not collected)`) so
the reader knows the signal is indirect.

## Namespace on the events receiver

**Namespace is a log attribute on this receiver, not a resource attribute.** Filter `attributes.k8s.namespace.name`, not
the flat `k8s.namespace.name`. The flat form is mapped on this data stream, so a query using it parses and executes and
returns **zero rows with no error** — on a Stack 9.4.4 cluster the flat field was populated on 0 of 832 events while the
`attributes.` form carried the namespace on all of them, so the flat filter discarded 300 matching `BackOff`, `Killing`
and `Unhealthy` events. The flat `k8s.*` paths do work on `metrics-kubeletstatsreceiver.otel-*` and
`metrics-k8sclusterreceiver.otel-*`, where namespace is a resource attribute; the events receiver is the exception.
Confirm with `COUNT(attributes.k8s.namespace.name)` against `COUNT(*)` before trusting an empty event result.
