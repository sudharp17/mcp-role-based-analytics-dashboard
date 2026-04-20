"""
Role-based access control.
Simple, explicit, and easy to explain in a course.
"""

# ── Role definitions ───────────────────────────────────────────────────────────
ROLES = {
    "sales_ops": {
        "label": "Sales Ops",
        "allowed_metrics": ["pipeline_value", "active_accounts"],
        "description": "Can view pipeline and account metrics. No revenue access.",
    },
    "finance": {
        "label": "Finance",
        "allowed_metrics": ["pipeline_value", "monthly_revenue", "active_accounts", "usage_by_plan"],
        "description": "Full access to all metrics including revenue.",
    },
}


def list_roles() -> list:
    return list(ROLES.keys())


def get_role_config(role: str) -> dict:
    if role not in ROLES:
        raise KeyError(f"Unknown role: '{role}'. Available: {list(ROLES.keys())}")
    return ROLES[role]


def get_allowed_metrics(role: str) -> list:
    """Return metric names this role can access."""
    return get_role_config(role)["allowed_metrics"]


def check_access(role: str, metric_name: str) -> tuple[bool, str]:
    """
    Returns (allowed: bool, reason: str).
    Call this before running any metric.
    """
    try:
        config = get_role_config(role)
    except KeyError:
        return False, f"Role '{role}' does not exist."

    if metric_name not in config["allowed_metrics"]:
        return False, (
            f"Role '{role}' does not have access to '{metric_name}'. "
            f"Allowed metrics: {config['allowed_metrics']}"
        )

    return True, "Access granted."
