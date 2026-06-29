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
    roles = [
        {
            "id": role_id,
            "label": config["label"],
            "description": config["description"],
        }
        for role_id, config in ROLES.items()
    ]
    return jsonify({"roles": roles})


@app.route("/api/metrics")
def api_metrics():
    role = request.args.get("role", "")
    if not role:
        return jsonify({"error": "role parameter required"}), 400

    try:
        allowed_metrics = get_allowed_metrics(role)
    except KeyError as error:
        return jsonify({"error": str(error)}), 400

    metrics = []
    for metric_name in allowed_metrics:
        config = get_metric_config(metric_name)
        metrics.append({
            "name": metric_name,
            "label": config["label"],
            "description": config["description"],
            "group_by_options": config["group_by_options"],
            "filter_options": config["filter_options"],
            "default_group_by": config["default_group_by"],
        })

    return jsonify({"role": role, "metrics": metrics})


@app.route("/api/run", methods=["POST"])
def api_run():
    data = request.get_json()
    role = data.get("role", "")
    metric_name = data.get("metric", "")
    group_by = data.get("group_by", "")
    filters = data.get("filters", {})
    inputs = {"role": role, "metric": metric_name, "group_by": group_by}

    allowed, reason = check_access(role, metric_name)
    if not allowed:
        log_event(role, "run_metric", inputs, False, reason)
        return jsonify({"error": reason, "access_denied": True}), 403

    try:
        config = METRICS[metric_name]
        effective_group_by = (
            group_by
            if group_by in config["group_by_options"]
            else config["default_group_by"]
        )
        result = config["handler"](
            group_by=effective_group_by,
            filters=filters,
        )
        log_event(
            role,
            "run_metric",
            inputs,
            True,
            f"{len(result.get('rows', []))} rows",
        )
    except Exception as error:
        log_event(role, "run_metric", inputs, False, str(error))
        return jsonify({"error": str(error)}), 500

    return jsonify(result)


@app.route("/api/drilldown", methods=["POST"])
def api_drilldown():
    data = request.get_json()
    role = data.get("role", "")
    metric_name = data.get("metric", "")
    segment = data.get("segment", "")
    inputs = {"role": role, "metric": metric_name, "segment": segment}

    allowed, reason = check_access(role, metric_name)
    if not allowed:
        log_event(role, "drilldown", inputs, False, reason)
        return jsonify({"error": reason, "access_denied": True}), 403

    try:
        result = METRICS[metric_name]["drilldown_handler"](segment)
        log_event(role, "drilldown", inputs, True, f"drilldown:{segment}")
    except Exception as error:
        log_event(role, "drilldown", inputs, False, str(error))
        return jsonify({"error": str(error)}), 500

    return jsonify(result)


@app.route("/api/audit")
def api_audit():
    limit = int(request.args.get("limit", 15))
    limit = min(limit, 50)
    return jsonify({"entries": get_recent_events(limit)})


if __name__ == "__main__":
    print("\n  Python Data API running on http://localhost:5001")
    print("  (called internally by the MCP server — not for direct use)\n")
    app.run(debug=False, port=5001)
