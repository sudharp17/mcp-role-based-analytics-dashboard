"""
Python data API — called internally by the TypeScript MCP server.
Not exposed to end users directly.
Run: python api.py  (port 5001)
"""

from flask import Flask, jsonify, request
from app.metrics import METRICS, get_metric_config
from app.access import check_access, get_allowed_metrics, ROLES
from app.audit import log_event, get_recent_events

app = Flask(__name__)


@app.route("/api/roles")
def api_roles():
    # TODO (Video 6): implement
    pass


@app.route("/api/metrics")
def api_metrics():
    # TODO (Video 6): implement
    pass


@app.route("/api/run", methods=["POST"])
def api_run():
    # TODO (Video 6): implement
    pass


@app.route("/api/drilldown", methods=["POST"])
def api_drilldown():
    # TODO (Video 6): implement
    pass


@app.route("/api/audit")
def api_audit():
    # TODO (Video 6): implement
    pass


if __name__ == "__main__":
    print("\n  Python Data API running on http://localhost:5001")
    print("  (called internally by the MCP server — not for direct use)\n")
    app.run(debug=False, port=5001)
