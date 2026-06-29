# MCP Role-Based Analytics Dashboard

This repository contains a role-based analytics dashboard implemented as an MCP App. The project demonstrates how to expose trusted analytics tools through the Model Context Protocol (MCP), render a sandboxed dashboard UI as an MCP resource, and enforce role-aware access controls while logging all tool activity.

## Project Overview

The solution is composed of three main parts:

- `role-based-analytics-mcp/api.py`: Python Flask backend serving metric metadata, run-time analytics, drill-down details, and audit logs.
- `role-based-analytics-mcp/mcp-server/server.ts`: TypeScript MCP server registering tools and serving the MCP app resource.
- `role-based-analytics-mcp/mcp-server/src/mcp-app.js`: Frontend app logic executed inside the MCP host that renders charts, filters, and drill-down interactions.

The dashboard uses sample CSV datasets in `role-based-analytics-mcp/data/`, representing CRM, billing, product usage, and support data. It shows how to build a controlled analytics layer that guards metric execution and returns only approved results to the host UI.

## Key Features

- Role-based metric discovery and execution
- Schema-driven MCP tool registration
- Interactive chart rendering with group-by and segments
- Drill-down details for selected metric segments
- Audit logging of tool calls and access decisions
- Graceful handling of backend errors and non-JSON responses

## Prerequisites

- Node.js 18+ and npm
- Python 3.10+
- Python `venv` module
- Internet access to install npm packages

## Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd MCP-Apps-with-Claude-Code-Build-an-Interactive-Analytics-Dashboard-27433008
```

### 2. Create a Python virtual environment

```bash
cd role-based-analytics-mcp
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install Python dependencies

```bash
pip install -r requirements.txt
```

### 4. Install Node.js dependencies

```bash
cd mcp-server
npm install
```

### 5. Build the MCP App UI bundle

```bash
npm run build
```

This generates the bundled MCP App HTML at `role-based-analytics-mcp/mcp-server/dist/mcp-app.html`.

## Running the Application

The system requires both the Python backend and the MCP server to run at the same time.

### 1. Start the Python backend

```bash
cd role-based-analytics-mcp
source .venv/bin/activate
python api.py
```

This starts the data API on `http://localhost:5001`.

### 2. Start the MCP server

```bash
cd role-based-analytics-mcp/mcp-server
npm run serve
```

The MCP server starts, registers tools, and serves the MCP app resource.

## How It Works

1. The MCP host connects to the MCP server at `/mcp`.
2. The registered tools expose the available metrics, run a metric, fetch drill-down details, and retrieve audit logs.
3. The Python backend applies role access rules before returning results.
4. The MCP app UI renders charts and drill-down results, then logs user actions via audit entries.

## Project Structure

- `role-based-analytics-mcp/`
  - `api.py` — Flask API entry point
  - `requirements.txt` — Python dependencies
  - `app/` — metric definitions, access rules, and audit logging
  - `data/` — sample CSV datasets
  - `mcp-server/` — MCP server and frontend app resources
    - `server.ts` — MCP server registration and CORS handling
    - `src/mcp-app.js` — MCP App frontend logic
    - `dist/mcp-app.html` — built app resource
    - `package.json` — Node scripts and dependencies

## Author

Sudha

Helping professionals build leaner business with AI and data science





[0]: # (Replace these placeholder URLs with actual course URLs)

[lil-course-url]: https://www.linkedin.com/learning/mcp-apps-with-claude-code-build-an-interactive-analytics-dashboard
[lil-thumbnail-url]: https://media.licdn.com/dms/image/v2/D560DAQEc0GGP4EXmyw/learning-public-crop_675_1200/B56Z5MAKERIEAY-/0/1779391570462?e=2147483647&v=beta&t=Du5lzxIshSQ6MHZoSqUOgQ7hFmgTMdL3qCkD3S6P0qQ

