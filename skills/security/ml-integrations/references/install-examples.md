# Worked install examples

Detailed install walkthroughs for packages with shared templates, ingest pipelines, or per-dataset handling.

## Install PAD

User: "Install PAD"

1. Gather state for `pad`. Package not installed, zero source hits, `logs-endpoint.events.process@custom` already has
   ProblemChild fields, no `@custom` pipeline, two stopped transforms, 15 jobs fit in available memory, tagged rules
   available.
2. Present the plan: warn about empty source data; merge `process.command_line_entropy`; create the PAD pipeline
   processor; start both transforms; create the PAD data view. Wait for confirm.
3. After confirm: `POST kbn:/api/fleet/epm/packages/pad`, merge-and-`PUT` the shared template, `PUT` the pipeline,
   restamp via existing description (reset only if transforms are new or stopped), `POST /_aliases` for each `.all`
   alias.
4. `GET /_transform/*pad*/_stats`. If checkpoint 1 is done (even with 0 docs), continue; otherwise wait for the user.
5. `POST kbn:/internal/ml/modules/setup/pad-ml` with a no-space `indexPatternName`, then install and enable rules tagged
   `Use Case: Privileged Access Detection`.
6. Report each section as created, updated, or skipped.

## Install Security for AI (technical preview)

User: "Install Security for AI"

1. `GET kbn:/api/status` reports 9.6.1, so continue. License is platinum. Package `security_ai` is not installed. Call
   out that it is a technical preview.
2. Bedrock has hits. The three OpenAI patterns have zero hits. `GET /_data_stream/logs-aws_bedrock.invocation-*` returns
   `logs-aws_bedrock.invocation-prod` and no `-default` stream. The OpenAI patterns match no data streams.
   `logs-aws_bedrock.invocation@custom` already has unrelated fields and processors. There is no transform pattern.
   `.google-gemini-3.8-flash-completion` is absent. Three jobs fit in memory.
3. Present the plan: warn about empty OpenAI sources; deep-merge `security_ai` and append
   `{version}-security_ai_ingest_pipeline` on each dataset only because those pipelines have unrelated processors and no
   `security_ai_ingest_pipeline` call yet; roll over `logs-aws_bedrock.invocation-prod` because that is the stream
   `GET /_data_stream/logs-aws_bedrock.invocation-*` returned; skip rollover for the OpenAI datasets because they have
   no data streams; create `logs-aws_bedrock.invocation-*` if missing; set up `security_ai-ml` with that index pattern;
   install rules tagged `Use Case: Security for AI`. Wait for confirm.
4. After confirm: `POST kbn:/api/fleet/epm/packages/security_ai`. Check the four trained model ids and report any that
   are missing without rolling back. Merge-and-`PUT` each template and `PUT` each pipeline with that one new processor,
   including datasets with no data stream. `POST /logs-aws_bedrock.invocation-prod/_rollover`. Do not call rollover on a
   `-default` name that was not returned.
5. Skip transforms and the checkpoint wait. `POST kbn:/internal/ml/modules/setup/security_ai-ml` with `indexPatternName`
   `logs-aws_bedrock.invocation-*`.
6. Install the tagged rules. Enable the six that do not need COMPLETION. The default completion endpoint is absent, so
   ask which returned endpoint to use and do not patch yet.
7. Report each section as created, updated, or skipped, including missing models.
