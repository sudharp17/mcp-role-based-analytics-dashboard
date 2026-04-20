"""
Metrics registry: maps metric names to their handler functions.
Centralizes all approved metrics and their configuration.
"""

# TODO (Video 7): import analytics functions and replace None handlers
# from app.analytics import (
#     pipeline_value, pipeline_value_drilldown,
#     monthly_revenue, monthly_revenue_drilldown,
#     active_accounts, active_accounts_drilldown,
#     usage_by_plan, usage_by_plan_drilldown,
# )

# ── Approved metrics registry ──────────────────────────────────────────────────
# handler and drilldown_handler are wired in Video 7.
# group_by_options and filter_options are filled in Video 4 with Claude Code.

METRICS = {
    "pipeline_value": {
        "label": "Pipeline Value",
        "description": "Total value of open deals by stage, region, rep, or plan",
        "handler": None,
        "drilldown_handler": None,
        "group_by_options": [],       # TODO (Video 4): fill in
        "filter_options": [],         # TODO (Video 4): fill in
        "default_group_by": "",       # TODO (Video 4): fill in
        "drilldown_field": "stage",
    },
    "monthly_revenue": {
        "label": "Monthly Revenue",
        "description": "MRR over time or by plan — finance only",
        "handler": None,
        "drilldown_handler": None,
        "group_by_options": [],       # TODO (Video 4): fill in
        "filter_options": [],         # TODO (Video 4): fill in
        "default_group_by": "",       # TODO (Video 4): fill in
        "drilldown_field": "month",
    },
    "active_accounts": {
        "label": "Active Accounts",
        "description": "Active customer accounts by plan or over time",
        "handler": None,
        "drilldown_handler": None,
        "group_by_options": [],       # TODO (Video 4): fill in
        "filter_options": [],         # TODO (Video 4): fill in
        "default_group_by": "",       # TODO (Video 4): fill in
        "drilldown_field": "plan",
    },
    "usage_by_plan": {
        "label": "Usage by Plan",
        "description": "Product feature usage events grouped by plan or feature",
        "handler": None,
        "drilldown_handler": None,
        "group_by_options": [],       # TODO (Video 4): fill in
        "filter_options": [],         # TODO (Video 4): fill in
        "default_group_by": "",       # TODO (Video 4): fill in
        "drilldown_field": "plan",
    },
}


def get_metric_config(metric_name: str) -> dict:
    """Return config for a metric, or raise KeyError if unknown."""
    if metric_name not in METRICS:
        raise KeyError(f"Unknown metric: '{metric_name}'. Available: {list(METRICS.keys())}")
    return METRICS[metric_name]


def list_metric_names() -> list:
    return list(METRICS.keys())
