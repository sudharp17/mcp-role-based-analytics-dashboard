/**
 * MCP App UI — Role-Based Analytics
 *
 * Runs inside the sandboxed iframe rendered by the MCP host.
 * Uses the App class from @modelcontextprotocol/ext-apps to communicate
 * with the MCP server via postMessage — not direct HTTP calls.
 *
 * Flow: user interaction → app.callServerTool() → MCP server → Python API → result
 */

import { App } from "@modelcontextprotocol/ext-apps";

// ── State ──────────────────────────────────────────────────────────────────────
let currentRole = "";
let currentMetric = "";
let currentGroupBy = "";
let currentMetricConfig = null;
let lastResult = null;

// ── Connect to MCP host ────────────────────────────────────────────────────────
const app = new App({ name: "Analytics Hub", version: "1.0.0" });
app.connect();

// ── Init: load roles ───────────────────────────────────────────────────────────
async function init() {
  // TODO (Video 10): implement
}

// ── Role change ────────────────────────────────────────────────────────────────
document.getElementById("role-select").addEventListener("change", async function() {
  // TODO (Video 10): implement
});

// ── Metric change ──────────────────────────────────────────────────────────────
document.getElementById("metric-select").addEventListener("change", function() {
  // TODO (Video 10): implement
});

// ── Run analysis ───────────────────────────────────────────────────────────────
document.getElementById("run-btn").addEventListener("click", runAnalysis);

async function runAnalysis() {
  // TODO (Video 11): implement
}

// ── Chart rendering ────────────────────────────────────────────────────────────
function renderChart(data) {
  // TODO (Video 11): implement
}

// ── Drill-down ─────────────────────────────────────────────────────────────────
async function runDrilldown(segment) {
  // TODO (Video 12): implement
}

// ── Audit log ──────────────────────────────────────────────────────────────────
async function loadAuditLog() {
  // TODO (Video 12): implement
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function formatValue(metric, val) {
  if (typeof val !== "number") return val;
  if (["pipeline_value", "monthly_revenue"].includes(metric))
    return "$" + val.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return val.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function formatCell(col, val) {
  if (val === null || val === undefined) return "—";
  if (typeof val === "number" &&
     (col.includes("value") || col.includes("mrr") || col.includes("revenue")))
    return "$" + val.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return val;
}

function showLoading() {
  document.getElementById("chart-card").style.display = "block";
  document.getElementById("loading").classList.add("visible");
  document.getElementById("chart-container").style.display = "none";
  document.getElementById("drill-hint").style.display = "none";
}

function hideLoading() {
  document.getElementById("loading").classList.remove("visible");
  document.getElementById("chart-container").style.display = "block";
}

function hideChart() {
  document.getElementById("chart-card").style.display = "none";
  document.getElementById("drilldown-panel").classList.remove("visible");
  document.getElementById("empty-state").style.display = "block";
  hideAccessDenied();
}

function showAccessDenied(msg) {
  const el = document.getElementById("access-denied");
  el.classList.add("visible");
  document.getElementById("access-denied-msg").textContent = msg;
  document.getElementById("chart-card").style.display = "none";
  document.getElementById("empty-state").style.display = "none";
}

function hideAccessDenied() {
  document.getElementById("access-denied").classList.remove("visible");
}

function hideDrilldown() {
  document.getElementById("drilldown-panel").classList.remove("visible");
}

// ── Start ──────────────────────────────────────────────────────────────────────
init();
