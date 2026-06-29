"""
Data layer: loads CSVs and provides filtering/aggregation helpers.
All functions return plain Python dicts or lists (JSON-serializable).
"""

import pandas as pd
import os

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")

EXPECTED_COLUMNS = {
    "crm_deals": ["deal_id", "company", "rep_name", "region", "plan", "stage", "deal_value", "close_date", "created_date"],
    "billing_revenue": ["month", "plan", "active_accounts", "new_accounts", "churned_accounts", "mrr", "expansion_revenue", "churn_revenue"],
    "product_usage": ["month", "plan", "feature", "total_events", "unique_users", "avg_session_minutes"],
}


def _load(name: str) -> pd.DataFrame:
    path = os.path.join(DATA_DIR, f"{name}.csv")
    if not os.path.exists(path):
        raise FileNotFoundError(f"Data file not found: {path}")
    df = pd.read_csv(path)
    missing = set(EXPECTED_COLUMNS[name]) - set(df.columns)
    if missing:
        raise ValueError(f"{name}.csv is missing columns: {missing}")
    return df


# ── pipeline_value ─────────────────────────────────────────────────────────────

def pipeline_value(group_by: str = "stage", filters: dict = None) -> dict:
    """Total deal value for open pipeline, grouped by a dimension."""
    df = _load("crm_deals")
    open_stages = ["Prospecting", "Qualified", "Proposal", "Negotiation"]
    df = df[df["stage"].isin(open_stages)]

    if filters:
        if "region" in filters:
            df = df[df["region"] == filters["region"]]
        if "plan" in filters:
            df = df[df["plan"] == filters["plan"]]
        if "rep_name" in filters:
            df = df[df["rep_name"] == filters["rep_name"]]

    valid_groups = ["stage", "region", "plan", "rep_name"]
    if group_by not in valid_groups:
        group_by = "stage"

    grouped = df.groupby(group_by)["deal_value"].sum().reset_index()
    grouped.columns = ["label", "value"]
    grouped = grouped.sort_values("value", ascending=False)

    return {
        "metric": "pipeline_value",
        "group_by": group_by,
        "total": float(df["deal_value"].sum()),
        "rows": grouped.to_dict(orient="records"),
        "chart_type": "bar",
        "x_label": group_by.replace("_", " ").title(),
        "y_label": "Pipeline Value ($)",
    }


def pipeline_value_drilldown(segment: str, segment_field: str = "stage") -> dict:
    """Drill down: show individual deals for a given stage/region/plan."""
    df = _load("crm_deals")
    open_stages = ["Prospecting", "Qualified", "Proposal", "Negotiation"]
    df = df[df["stage"].isin(open_stages)]

    if segment_field not in df.columns:
        segment_field = "stage"

    df = df[df[segment_field] == segment]
    df = df.sort_values("deal_value", ascending=False).head(20)

    return {
        "metric": "pipeline_value",
        "drilldown_field": segment_field,
        "segment": segment,
        "count": len(df),
        "rows": df[["deal_id", "company", "rep_name", "plan", "stage", "deal_value", "close_date"]].to_dict(orient="records"),
    }


# ── monthly_revenue ────────────────────────────────────────────────────────────
def monthly_revenue(group_by: str = "month", filters: dict = None) -> dict:
    """Monthly recurring revenue grouped by month or plan."""
    df = _load("billing_revenue")

    if filters:
        if "plan" in filters:
            df = df[df["plan"] == filters["plan"]]

    valid_groups = ["month", "plan"]
    if group_by not in valid_groups:
        group_by = "month"

    grouped = df.groupby(group_by)["mrr"].sum().reset_index()
    grouped.columns = ["label", "value"]
    if group_by != "month":
        grouped = grouped.sort_values("value", ascending=False)

    return {
        "metric": "monthly_revenue",
        "group_by": group_by,
        "total": float(df["mrr"].sum()),
        "rows": grouped.to_dict(orient="records"),
        "chart_type": "line" if group_by == "month" else "bar",
        "x_label": "Month" if group_by == "month" else "Plan",
        "y_label": "Monthly Recurring Revenue ($)",
    }


def monthly_revenue_drilldown(segment: str) -> dict:
    """Show billing rows matching a plan or month."""
    df = _load("billing_revenue")
    df = df[(df["plan"] == segment) | (df["month"] == segment)]

    return {
        "metric": "monthly_revenue",
        "segment": segment,
        "rows": df[["month", "plan", "mrr", "active_accounts", "churned_accounts"]].to_dict(orient="records"),
        "count": len(df),
    }

# ── active_accounts ────────────────────────────────────────────────────────────
def active_accounts(group_by: str = "plan", filters: dict = None) -> dict:
    """Active customer accounts grouped by plan or month."""
    df = _load("billing_revenue")

    if filters:
        if "plan" in filters:
            df = df[df["plan"] == filters["plan"]]

    valid_groups = ["plan", "month"]
    if group_by not in valid_groups:
        group_by = "plan"

    grouped = df.groupby(group_by)["active_accounts"].sum().reset_index()
    grouped.columns = ["label", "value"]
    if group_by != "month":
        grouped = grouped.sort_values("value", ascending=False)

    return {
        "metric": "active_accounts",
        "group_by": group_by,
        "total": float(df["active_accounts"].sum()),
        "rows": grouped.to_dict(orient="records"),
        "chart_type": "bar" if group_by == "plan" else "line",
        "x_label": "Plan" if group_by == "plan" else "Month",
        "y_label": "Active Accounts",
    }


def active_accounts_drilldown(segment: str) -> dict:
    """Show billing rows matching a plan or month."""
    df = _load("billing_revenue")
    df = df[(df["plan"] == segment) | (df["month"] == segment)]

    return {
        "metric": "active_accounts",
        "segment": segment,
        "rows": df[["month", "plan", "active_accounts", "churned_accounts"]].to_dict(orient="records"),
        "count": len(df),
    }

# ── usage_by_plan ──────────────────────────────────────────────────────────────
def usage_by_plan(group_by: str = "plan", filters: dict = None) -> dict:
    """Product usage events grouped by plan or feature."""
    df = _load("product_usage")

    if filters:
        if "plan" in filters:
            df = df[df["plan"] == filters["plan"]]
        if "feature" in filters:
            df = df[df["feature"] == filters["feature"]]

    valid_groups = ["plan", "feature"]
    if group_by not in valid_groups:
        group_by = "plan"

    grouped = df.groupby(group_by)["total_events"].sum().reset_index()
    grouped.columns = ["label", "value"]
    grouped = grouped.sort_values("value", ascending=False)

    return {
        "metric": "usage_by_plan",
        "group_by": group_by,
        "total": float(df["total_events"].sum()),
        "rows": grouped.to_dict(orient="records"),
        "chart_type": "pie" if group_by == "plan" else "bar",
        "x_label": "Plan" if group_by == "plan" else "Feature",
        "y_label": "Total Events",
    }


def usage_by_plan_drilldown(segment: str) -> dict:
    """Show usage rows matching a plan or feature."""
    df = _load("product_usage")
    df = df[(df["plan"] == segment) | (df["feature"] == segment)]

    return {
        "metric": "usage_by_plan",
        "segment": segment,
        "rows": df[["month", "plan", "feature", "total_events"]].to_dict(orient="records"),
        "count": len(df),
    }
