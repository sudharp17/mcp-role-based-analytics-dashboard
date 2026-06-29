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
import { z } from "zod";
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
  try {
    const res = await fetch(url, options);
    // Read as text first so we can gracefully handle non-JSON error pages
    const text = await res.text();
    if (!res.ok) {
      return { error: `Python API error ${res.status} ${res.statusText}: ${text}` };
    }
    try {
      return text ? JSON.parse(text) : {};
    } catch (err) {
      return { error: `Invalid JSON from Python API: ${err?.message || err}` };
    }
  } catch (err) {
    return { error: `Unable to contact Python API: ${err?.message || err}` };
  }
}

// ── MCP Server setup ──────────────────────────────────────────────────────────

const server = new McpServer({
  name: "role-analytics",
  version: "1.0.0",
});

// ── Tool 1: list_metrics ──────────────────────────────────────────────────────
registerAppTool(
  server,
  "list_metrics",
  {
    title: "List Available Metrics",
    description:
      "List all analytics metrics available to a given role. Use this first to discover what a role can access.",
    inputSchema: z.object({
      role: z.string().describe("The user role: 'sales_ops' or 'finance'"),
    }),
    _meta: {
      ui: {
        resourceUri: APP_RESOURCE_URI,
        csp: "script-src 'self' 'unsafe-inline' https://cdn.plot.ly; style-src 'self' 'unsafe-inline'",
      },
    },
  },
  async ({ role }: { role: string }) => {
    try {
      const data = await callPythonAPI("GET", `/api/metrics?role=${role}`);
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    } catch (err) {
      return { content: [{ type: "text" as const, text: JSON.stringify({ error: String(err) }) }] };
    }
  }
);

// ── Tool 2: run_metric ────────────────────────────────────────────────────────
  registerAppTool(
    server,
    "run_metric",
    {
      title: "Run Metric",
      description:
        "Execute an analytics metric for a role and return aggregated results suitable for charting.",
      inputSchema: z.object({
        role: z.string().describe("The user role: 'sales_ops' or 'finance'"),
        metric: z.string().describe("The metric to run"),
        group_by: z.string().optional().describe("Optional group-by dimension"),
        filters: z.record(z.any()).optional().describe("Optional filters object"),
      }),
      _meta: {
        ui: {
          resourceUri: APP_RESOURCE_URI,
          csp: "script-src 'self' 'unsafe-inline' https://cdn.plot.ly; style-src 'self' 'unsafe-inline'",
        },
      },
    },
    async ({ role, metric, group_by, filters }: { role: string; metric: string; group_by?: string; filters?: Record<string, unknown> }) => {
      try {
        const body: any = { role, metric };
        if (group_by) body.group_by = group_by;
        if (filters) body.filters = filters;
        const data = await callPythonAPI("POST", "/api/run", body);
        return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
      } catch (err) {
        return { content: [{ type: "text" as const, text: JSON.stringify({ error: String(err) }) }] };
      }
    }
  );

// ── Tool 3: get_drilldown ─────────────────────────────────────────────────────
registerAppTool(
  server,
  "get_drilldown",
  {
    title: "Get Drill-Down Detail",
    description:
      "Get detailed records for a specific segment of a metric. Call this after run_metric when the user wants to inspect a specific bar or slice.",
    inputSchema: z.object({
      role: z.string().describe("The user role: 'sales_ops' or 'finance'"),
      metric: z.string().describe("The metric to drill into"),
      segment: z.string().describe("The segment value to drill into (e.g. 'Negotiation', 'Enterprise')"),
    }),
    _meta: {
      ui: {
        resourceUri: APP_RESOURCE_URI,
        csp: "script-src 'self' 'unsafe-inline' https://cdn.plot.ly; style-src 'self' 'unsafe-inline'",
      },
    },
  },
  async ({ role, metric, segment }: { role: string; metric: string; segment: string }) => {
    try {
      const data = await callPythonAPI("POST", "/api/drilldown", { role, metric, segment });
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    } catch (err) {
      return { content: [{ type: "text" as const, text: JSON.stringify({ error: String(err) }) }] };
    }
  }
);

// ── Tool 4: get_audit_log ─────────────────────────────────────────────────────
registerAppTool(
  server,
  "get_audit_log",
  {
    title: "Get Audit Log",
    description: "Return recent audit log entries showing all tool calls made.",
    inputSchema: z.object({
      limit: z.number().optional().describe("Number of recent entries to return (default 10, max 50)"),
    }),
    _meta: {
      ui: {
        resourceUri: APP_RESOURCE_URI,
        csp: "script-src 'self' 'unsafe-inline' https://cdn.plot.ly; style-src 'self' 'unsafe-inline'",
      },
    },
  },
  async ({ limit = 10 }: { limit?: number }) => {
    try {
      const data = await callPythonAPI("GET", `/api/audit?limit=${Math.min(limit, 50)}`);
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    } catch (err) {
      return { content: [{ type: "text" as const, text: JSON.stringify({ error: String(err) }) }] };
    }
  }
);

// ── Resource: serve the bundled HTML UI ───────────────────────────────────────
registerAppResource(
  server,
  APP_RESOURCE_URI,
  APP_RESOURCE_URI,
  { mimeType: RESOURCE_MIME_TYPE },
  async () => {
    const htmlPath = path.join(__dirname, "dist", "mcp-app.html");
    const html = await fs.readFile(htmlPath, "utf-8");
    return {
      contents: [
        {
          uri: APP_RESOURCE_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: html,
        },
      ],
    };
  }
);

// ── HTTP server ───────────────────────────────────────────────────────────────

const app = express();
// Configure CORS to accept requests from local hosts used in development (basic-host)
app.use(
  cors({
    origin: true,
    methods: ["GET", "POST", "OPTIONS"],
      // Allow MCP client to send its protocol/version headers during the
      // streaming handshake (required by hosts like basic-host).
      allowedHeaders: [
        "Content-Type",
        "Accept",
        "Authorization",
        "X-Requested-With",
        "MCP-Protocol-Version",
        "MCP-Client-Version",
        "MCP-Session-Id",
        "mcp-protocol-version",
      ],
      exposedHeaders: ["Content-Type", "Accept", "MCP-Protocol-Version", "MCP-Client-Version"],
    credentials: true,
  })
);
// Ensure preflight requests are handled
app.options("*", cors());
app.use(express.json());

app.post("/mcp", async (req, res) => {
  console.log("[mcp] incoming /mcp request headers:", JSON.stringify(req.headers));
  try {
    console.log("[mcp] incoming /mcp request body:", typeof req.body === 'string' ? req.body : JSON.stringify(req.body));
  } catch (e) {
    console.log("[mcp] could not serialize request body:", e?.message || e);
  }
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.on("close", () => transport.close());
  try {
    await server.connect(transport);
  } catch (err: any) {
    // If a previous transport is still connected, close it and retry once.
    if (String(err.message || err).includes("Already connected to a transport")) {
      try {
        await server.close();
      } catch (closeErr) {
        console.warn("Error closing existing MCP connection:", closeErr);
      }
      // retry connect
      await server.connect(transport);
    } else {
      throw err;
    }
  }
  console.log("[mcp] handing request to transport.handleRequest");
  try {
    await transport.handleRequest(req, res, req.body);
  } catch (e: any) {
    console.error('[mcp] transport.handleRequest error:', e?.stack || e);
    throw e;
  }
});

app.listen(3001, () => {
  console.log("\n  Role-Based Analytics MCP App");
  console.log("  ─────────────────────────────");
  console.log("  MCP server:  http://localhost:3001/mcp");
  console.log("  Python API:  http://localhost:5001 (must be running)");
  console.log("\n  To test locally: use basic-host or cloudflared\n");
});
