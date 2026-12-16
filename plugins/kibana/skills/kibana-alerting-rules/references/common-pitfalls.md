# Common pitfalls

1. **Wrong system** — creating a classic rule for a new request that did not name a classic rule type while Universal
   Alerting is available, or editing an existing rule without looking it up in both systems.
2. **Mixed concepts** — rule-level actions or connectors in a Universal Alerting answer, or action policies and routing
   tags in a classic one.
3. **Wrong notification scope** — creating policies, workflows, or actions when the user only asked for a rule, or
   skipping notifications when the user asked to be alerted, or inventing a destination the user did not name.
4. **Read-only violations** — creating or mutating anything when the user asked only to list or filter.
5. **Unverified success** — reporting success without reading the rule or policy back.
