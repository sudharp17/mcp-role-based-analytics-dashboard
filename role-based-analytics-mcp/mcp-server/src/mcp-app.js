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
  await app.callServerTool({
    name: "list_metrics",
    arguments: { role: "sales_ops" },
  });

  const roles = [
    {
      id: "sales_ops",
      label: "Sales Ops",
      description: "Can view pipeline and account metrics. No revenue access.",
    },
    {
      id: "finance",
      label: "Finance",
      description: "Full access to all metrics including revenue.",
    },
  ];

  const roleSelect = document.getElementById("role-select");
  roles.forEach((role) => {
    const opt = document.createElement("option");
    opt.value = role.id;
    opt.textContent = role.label;
    opt.dataset.desc = role.description;
    roleSelect.appendChild(opt);
  });

  await loadAuditLog();
}

// ── Role change ────────────────────────────────────────────────────────────────
document.getElementById("role-select").addEventListener("change", async function() {
  currentRole = this.value;

  const metricSelect = document.getElementById("metric-select");
  metricSelect.innerHTML = '<option value="">— Select a metric —</option>';
  metricSelect.disabled = true;
  document.getElementById("run-btn").disabled = true;
  document.getElementById("group-by-group").style.display = "none";
  hideChart();

  if (!currentRole) {
    document.getElementById("role-info").style.display = "none";
    return;
  }

  const selectedOption = this.options[this.selectedIndex];
  document.getElementById("role-info").style.display = "block";
  document.getElementById("role-info-label").textContent = selectedOption.textContent;
  document.getElementById("role-info-desc").textContent = selectedOption.dataset.desc || "";

  const result = await app.callServerTool({
    name: "list_metrics",
    arguments: { role: currentRole },
  });

  const text = result.content?.find(function (c) {
    return c.type === "text";
  })?.text;

  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch (e) {
    // Tool returned plain text (MCP error or message) instead of JSON.
    data = { error: String(text || e.message) };
  }

  if (data.error) {
    return;
  }

  (data.metrics || []).forEach((m) => {
    const opt = document.createElement("option");
    opt.value = m.name;
    opt.textContent = m.label;
    opt.dataset.config = JSON.stringify(m);
    metricSelect.appendChild(opt);
  });

  metricSelect.disabled = false;
});

// ── Metric change ──────────────────────────────────────────────────────────────
document.getElementById("metric-select").addEventListener("change", function() {
  currentMetric = this.value;

  if (!currentMetric) {
    document.getElementById("run-btn").disabled = true;
    document.getElementById("group-by-group").style.display = "none";
    return;
  }

  const selectedOption = this.options[this.selectedIndex];
  currentMetricConfig = JSON.parse(selectedOption.dataset.config || "{}");

  const groupBySelect = document.getElementById("group-by-select");
  groupBySelect.innerHTML = "";

  (currentMetricConfig.group_by_options || []).forEach((g) => {
    const opt = document.createElement("option");
    opt.value = g;
    opt.textContent = g
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    if (g === currentMetricConfig.default_group_by) {
      opt.selected = true;
    }
    groupBySelect.appendChild(opt);
  });

  document.getElementById("group-by-group").style.display = "block";
  document.getElementById("run-btn").disabled = false;
  hideChart();
});

// ── Run analysis ───────────────────────────────────────────────────────────────
document.getElementById("run-btn").addEventListener("click", runAnalysis);

async function runAnalysis() {
  if (!currentRole || !currentMetric) return;

  currentGroupBy = document.getElementById("group-by-select").value;
  showLoading();
  hideAccessDenied();
  hideDrilldown();
  document.getElementById("empty-state").style.display = "none";

  try {
    const result = await app.callServerTool({
      name: "run_metric",
      arguments: {
        role: currentRole,
        metric: currentMetric,
        group_by: currentGroupBy,
      },
    });

    hideLoading();

    const textItem = Array.isArray(result?.content)
      ? result.content.find((item) => item.type === "text")
      : null;
    let data = {};
    if (textItem) {
      try {
        data = JSON.parse(textItem.text);
      } catch (e) {
        data = { error: String(textItem.text) };
      }
    }

    if (data.access_denied) {
      showAccessDenied(data.error);
      await loadAuditLog();
      return;
    }

    if (data.error) {
      showAccessDenied("Error: " + data.error);
      return;
    }

    lastResult = data;
    renderChart(data);
    await loadAuditLog();
  } catch (e) {
    hideLoading();
    showAccessDenied("Error: " + e.message);
  }
}

// ── Chart rendering ────────────────────────────────────────────────────────────
function renderChart(data) {
  document.getElementById("chart-card").style.display = "block";
  document.getElementById("chart-title").textContent = currentMetricConfig?.label || currentMetric;
  document.getElementById("chart-subtitle").textContent = "Grouped by: " + currentGroupBy.replace(/_/g, " ");
  document.getElementById("stat-value").textContent = formatValue(data.metric, data.total);

  const labels = Array.isArray(data.rows) ? data.rows.map((r) => r.label) : [];
  const values = Array.isArray(data.rows) ? data.rows.map((r) => r.value) : [];

  const layout = {
    paper_bgcolor: "#1a1d27",
    plot_bgcolor: "#1a1d27",
    font: {
      color: "#94a3b8",
      size: 11,
      family: "-apple-system, sans-serif",
    },
    margin:
      data.chart_type === "pie"
        ? { t: 10, r: 20, b: 20, l: 20 }
        : { t: 10, r: 20, b: 60, l: 70 },
    xaxis: {
      gridcolor: "#2d3148",
      color: "#64748b",
    },
    yaxis: {
      gridcolor: "#2d3148",
      color: "#64748b",
    },
    showlegend: false,
  };

  const traces = [];
  if (data.chart_type === "bar") {
    traces.push({
      type: "bar",
      x: labels,
      y: values,
      marker: {
        color: [
          "#7c3aed",
          "#6d28d9",
          "#5b21b6",
          "#4c1d95",
          "#8b5cf6",
          "#a78bfa",
        ],
      },
    });
    layout.xaxis.title = { text: data.x_label };
    layout.yaxis.title = { text: data.y_label };
  } else if (data.chart_type === "line") {
    traces.push({
      type: "scatter",
      mode: "lines+markers",
      x: labels,
      y: values,
      line: { color: "#7c3aed", width: 2.5 },
      marker: { color: "#a78bfa", size: 7 },
    });
    layout.xaxis.title = { text: data.x_label };
    layout.yaxis.title = { text: data.y_label };
  } else if (data.chart_type === "pie") {
    traces.push({
      type: "pie",
      labels,
      values,
      marker: {
        colors: [
          "#7c3aed",
          "#6d28d9",
          "#a78bfa",
          "#5b21b6",
        ],
      },
      textinfo: "label+percent",
      textfont: { color: "#e2e8f0" },
    });
  }

  Plotly.newPlot("chart-container", traces, layout, {
    responsive: true,
    displayModeBar: false,
  });

  const chartContainer = document.getElementById("chart-container");
  if (chartContainer) {
    chartContainer.on("plotly_click", async function (eventData) {
      const point = eventData?.points?.[0];
      if (!point) return;
      const segment = data.chart_type === "pie" ? point.label : point.x;
      await runDrilldown(segment);
      document.getElementById("drill-hint").style.display =
        data.chart_type !== "line" ? "block" : "none";
    });
  }
}

// ── Drill-down ─────────────────────────────────────────────────────────────────
async function runDrilldown(segment) {
  const result = await app.callServerTool({
    name: "get_drilldown",
    arguments: {
      role: currentRole,
      metric: currentMetric,
      segment,
    },
  });

  await loadAuditLog();

  const textItem = Array.isArray(result?.content)
    ? result.content.find((item) => item.type === "text")
    : null;
  let data = {};
  if (textItem) {
    try {
      data = JSON.parse(textItem.text);
    } catch (e) {
      data = { error: String(textItem.text) };
    }
  }

  document.getElementById("drilldown-title").textContent = "Drill-Down: " + segment;
  document.getElementById("drilldown-subtitle").textContent =
    (currentMetricConfig?.label || currentMetric) +
    (data.count !== undefined ? " — " + data.count + " records" : "");

  const rows = Array.isArray(data.rows) ? data.rows : [];
  const thead = document.getElementById("drilldown-thead");
  const tbody = document.getElementById("drilldown-tbody");

  if (rows.length === 0) {
    thead.innerHTML = "";
    tbody.innerHTML =
      '<tr><td colspan="99" style="color:#475569">No data</td></tr>';
  } else {
    const cols = Object.keys(rows[0] || {});
    thead.innerHTML =
      "<tr>" +
      cols.map((col) => `<th>${col.replace(/_/g, " ")}</th>`).join("") +
      "</tr>";
    tbody.innerHTML = rows
      .map(
        (row) =>
          "<tr>" +
          cols
            .map(
              (col) =>
                `<td>${formatCell(col, row[col])}</td>`
            )
            .join("") +
          "</tr>"
      )
      .join("");
  }

  const drilldownPanel = document.getElementById("drilldown-panel");
  drilldownPanel.classList.add("visible");
  drilldownPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ── Audit log ──────────────────────────────────────────────────────────────────
async function loadAuditLog() {
  const result = await app.callServerTool({
    name: "get_audit_log",
    arguments: { limit: 15 },
  });

  const textItem = Array.isArray(result?.content)
    ? result.content.find((item) => item.type === "text")
    : null;
  let data = {};
  if (textItem) {
    try {
      data = JSON.parse(textItem.text);
    } catch (e) {
      data = { error: String(textItem.text) };
    }
  }
  const entries = Array.isArray(data.entries) ? data.entries : [];
  const auditList = document.getElementById("audit-list");

  if (entries.length === 0) {
    auditList.innerHTML =
      '<div style="color:#475569;font-size:12px;padding:6px">No activity yet.</div>';
    return;
  }

  document.getElementById("audit-count").textContent = "(" + entries.length + ")";
  auditList.innerHTML = entries
    .map((e) => {
      const roleClass = `role-tag role-${e.role.replace(/[^a-z_]/g, "_")}`;
      const statusClass = e.success ? "status-ok" : "status-fail";
      const statusIcon = e.success ? "✓" : "✗";
      const detail = e.message || "";
      const timestamp = new Date(e.timestamp).toLocaleTimeString();
      return `
        <div class="audit-item">
          <span class="ts">${timestamp}</span>
          <span class="${roleClass}">${e.role}</span>
          <span class="action">${e.action}</span>
          <span class="detail">${detail}</span>
          <span class="${statusClass}">${statusIcon}</span>
        </div>`;
    })
    .join("");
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
