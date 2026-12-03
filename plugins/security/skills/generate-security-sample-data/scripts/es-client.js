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
 * Elasticsearch client for SOC skills, built on Node's built-in http and https modules.
 * Supports Cloud ID, direct URL, API key, and basic auth.
 */

import http from "node:http";
import https from "node:https";

try {
  process.loadEnvFile();
} catch {}

// Request fields sent as URL query parameters; everything else goes in the JSON body.
const QUERY_PARAMS = new Set([
  "allow_no_indices",
  "conflicts",
  "expand_wildcards",
  "format",
  "ignore_unavailable",
  "refresh",
  "scroll",
]);

function getConfig() {
  const cloudId = process.env.ELASTICSEARCH_CLOUD_ID;
  const url = process.env.ELASTICSEARCH_URL;
  const apiKey = process.env.ELASTICSEARCH_API_KEY;
  const username = process.env.ELASTICSEARCH_USERNAME;
  const password = process.env.ELASTICSEARCH_PASSWORD;

  let node;
  if (cloudId) {
    const [host, esId] = Buffer.from(cloudId.slice(cloudId.indexOf(":") + 1), "base64")
      .toString("utf8")
      .split("$");
    node = `https://${esId}.${host}`;
  } else if (url) {
    node = url.replace(/\/+$/, "");
  } else {
    console.error("Error: No Elasticsearch connection configured.");
    console.error("Set ELASTICSEARCH_CLOUD_ID or ELASTICSEARCH_URL environment variable.");
    process.exit(1);
  }

  const headers = { "User-Agent": "elastic-agentic" };
  if (apiKey) {
    headers["Authorization"] = `ApiKey ${apiKey}`;
  } else if (username && password) {
    headers["Authorization"] = `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`;
  } else if (username || password) {
    console.error("Error: Both ELASTICSEARCH_USERNAME and ELASTICSEARCH_PASSWORD must be set for basic auth.");
    process.exit(1);
  }

  // Applies to this client's connections only, never to the rest of the process (such as Kibana requests).
  const insecure = process.env.ELASTICSEARCH_INSECURE === "true";

  return { node, headers, insecure };
}

function splitParams(params) {
  const query = {};
  const body = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (QUERY_PARAMS.has(key)) query[key] = Array.isArray(value) ? value.join(",") : String(value);
    else body[key] = value;
  }
  return { query, body };
}

/**
 * Create a client exposing the Elasticsearch operations the skill scripts use.
 * Responses are the parsed JSON bodies, as with the official client.
 */
export function createClient() {
  const { node, headers, insecure } = getConfig();
  const isHttps = node.startsWith("https:");
  const transport = isHttps ? https : http;
  const agent = isHttps
    ? new https.Agent({ keepAlive: true, rejectUnauthorized: !insecure })
    : new http.Agent({ keepAlive: true });

  function send(method, url, requestHeaders, payload) {
    return new Promise((resolve, reject) => {
      const req = transport.request(url, { method, agent, headers: requestHeaders }, (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => resolve({ status: res.statusCode, text: Buffer.concat(chunks).toString("utf8") }));
        res.on("error", reject);
      });
      req.on("error", reject);
      req.end(payload);
    });
  }

  async function request(method, path, { query = {}, body, ndjson = false } = {}) {
    const url = new URL(`${node}${path}`);
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);

    let payload;
    if (ndjson) payload = body.map((line) => JSON.stringify(line)).join("\n") + "\n";
    else if (body !== undefined) payload = JSON.stringify(body);

    const requestHeaders = { ...headers };
    if (payload !== undefined) {
      requestHeaders["Content-Type"] = ndjson ? "application/x-ndjson" : "application/json";
      requestHeaders["Content-Length"] = Buffer.byteLength(payload);
    }

    let status, text;
    try {
      ({ status, text } = await send(method, url, requestHeaders, payload));
    } catch (e) {
      // Name the reason (ECONNREFUSED, TLS, DNS) and which request failed.
      throw new Error(`${method} ${url.origin}${path} failed: ${e.errors?.[0]?.message ?? e.message}`, { cause: e });
    }

    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      // Proxies and load balancers can answer with HTML or plain text.
      throw new Error(`HTTP ${status}: ${text.slice(0, 500)}`);
    }
    if (status < 200 || status >= 300) {
      const error = data.error;
      throw new Error(error?.type ? `${error.type}: ${error.reason}` : `HTTP ${status}: ${text}`);
    }
    return data;
  }

  function withIndex({ index, ...rest }) {
    const { query, body } = splitParams(rest);
    return { path: index ? `/${encodeURIComponent(index)}` : "", query, body };
  }

  return {
    info: () => request("GET", "/"),
    search(params) {
      const { path, query, body } = withIndex(params);
      return request("POST", `${path}/_search`, { query, body });
    },
    scroll: ({ scroll_id, scroll }) => request("POST", "/_search/scroll", { body: { scroll_id, scroll } }),
    clearScroll: ({ scroll_id }) => request("DELETE", "/_search/scroll", { body: { scroll_id } }),
    bulk: ({ body, ...params }) => request("POST", "/_bulk", { query: splitParams(params).query, body, ndjson: true }),
    deleteByQuery({ body: requestBody, ...params }) {
      const { path, query, body } = withIndex(params);
      return request("POST", `${path}/_delete_by_query`, { query, body: { ...requestBody, ...body } });
    },
    indices: {
      refresh(params) {
        const { path, query } = withIndex(params);
        return request("POST", `${path}/_refresh`, { query });
      },
    },
    esql: {
      query: ({ format, ...body }) => request("POST", "/_query", { query: format ? { format } : {}, body }),
    },
    close: async () => agent.destroy(),
  };
}

export async function testConnection() {
  try {
    const client = createClient();
    const info = await client.info();
    console.log(`Connected to Elasticsearch cluster: ${info.cluster_name}`);
    console.log(`Version: ${info.version.number}`);
    await client.close();
    return true;
  } catch (error) {
    console.error(`Connection failed: ${error.message}`);
    return false;
  }
}
