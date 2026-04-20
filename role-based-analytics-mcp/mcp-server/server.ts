/**
 * MCP App Server — Role-Based Analytics
 *
 * This server does two things:
 * 1. Registers MCP tools that call the Python data API (api.py on :5001)
 * 2. Serves the bundled HTML UI as an MCP resource (ui://analytics/app)
 *
 * Run: npm run serve
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  registerAppTool,
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import cors from "cors";
import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Python Flask API base URL
const PYTHON_API = "http://localhost:5001";

// The ui:// URI that identifies our app resource
const APP_RESOURCE_URI = "ui://analytics/app";

// ── Helper: call the Python data API ─────────────────────────────────────────

async function callPythonAPI(
  method: "GET" | "POST",
  endpoint: string,
  body?: object
): Promise<unknown> {
  const url = `${PYTHON_API}${endpoint}`;
  const options: RequestInit = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(url, options);
  return res.json();
}

// ── MCP Server setup ──────────────────────────────────────────────────────────

const server = new McpServer({
  name: "role-analytics",
  version: "1.0.0",
});

// ── Tool 1: list_metrics ──────────────────────────────────────────────────────
// TODO (Video 5): add registerAppTool call for "list_metrics"

// ── Tool 2: run_metric ────────────────────────────────────────────────────────
// TODO (Video 5 + 7): add registerAppTool call for "run_metric"

// ── Tool 3: get_drilldown ─────────────────────────────────────────────────────
// TODO (Video 12): add registerAppTool call for "get_drilldown"

// ── Tool 4: get_audit_log ─────────────────────────────────────────────────────
// TODO (Video 12): add registerAppTool call for "get_audit_log"

// ── Resource: serve the bundled HTML UI ───────────────────────────────────────
// TODO (Video 9): add registerAppResource call

// ── HTTP server ───────────────────────────────────────────────────────────────

const app = express();
app.use(cors());
app.use(express.json());

app.post("/mcp", async (req, res) => {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.on("close", () => transport.close());
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

app.listen(3001, () => {
  console.log("\n  Role-Based Analytics MCP App");
  console.log("  ─────────────────────────────");
  console.log("  MCP server:  http://localhost:3001/mcp");
  console.log("  Python API:  http://localhost:5001 (must be running)");
  console.log("\n  To test locally: use basic-host or cloudflared\n");
});
