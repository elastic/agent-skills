#!/usr/bin/env node
/*
 * Copyright Elastic Technologies Inc. and/or licensed to Elastic Technologies Inc. under one
 * or more contributor license agreements. See the NOTICE file distributed with
 * this work for additional information regarding copyright
 * ownership. Elastic Technologies Inc. licenses this file to you under
 * the Apache License, Version 2.0 (the "License"); you may
 * not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

/**
 * Searches and lists Security cases through the Kibana Cases API.
 * Every other case operation goes through the `elastic` CLI (`elastic kb cases ...`). This script exists only because
 * CLI 0.7.0 drops the query parameters of `elastic kb cases find-cases`, so it takes no filters.
 */

import { getBasePath, getKibanaConfig, kibanaGet } from "./kibana-client.js";

const OWNER = "securitySolution";

function parseArgs(argv) {
  const result = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2).replace(/-/g, "_");
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        const values = [];
        let j = i + 1;
        while (j < argv.length && !argv[j].startsWith("--")) {
          values.push(argv[j]);
          j++;
        }
        result[key] = values.length === 1 ? values[0] : values;
        i = j - 1;
      } else {
        result[key] = true;
      }
    }
  }
  return result;
}

async function findCases(args, space) {
  const params = { owner: OWNER, sortField: "createdAt", sortOrder: "desc" };
  if (args.tags) params.tags = args.tags;
  if (args.status) params.status = args.status;
  if (args.severity) params.severity = args.severity;
  if (args.search) params.search = args.search;
  if (args.per_page) params.perPage = args.per_page;
  if (args.page) params.page = args.page;

  const result = await kibanaGet("/api/cases/_find", params, space);
  console.log(JSON.stringify(result, null, 2));
  return result;
}

async function listCases(args, space) {
  const listArgs = { ...args, search: null, tags: null, severity: null };
  if (!listArgs.per_page) listArgs.per_page = 10;
  if (!listArgs.page) listArgs.page = 1;
  return findCases(listArgs, space);
}

async function main() {
  const config = getKibanaConfig();

  const cmd = process.argv[2];
  const rawArgs = parseArgs(process.argv.slice(3));
  const space = rawArgs.space;

  try {
    switch (cmd) {
      case "find":
        await findCases(rawArgs, space);
        break;
      case "list":
        await listCases(rawArgs, space);
        break;
      case "target":
        console.log(JSON.stringify({ url: getBasePath(config, space) }));
        break;
      default:
        console.error("Error: unknown command. Use: find, list, target");
        process.exit(1);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
