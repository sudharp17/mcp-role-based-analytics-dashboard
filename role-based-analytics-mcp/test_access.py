"""
Access control tests — run before building the MCP server.
Verifies that check_access() enforces the role model correctly.

Run: python test_access.py
"""

from app.access import check_access

def test(description, role, metric, expect_allowed):
    allowed, reason = check_access(role, metric)
    status = "PASS" if allowed == expect_allowed else "FAIL"
    print(f"[{status}] {description}")
    if status == "FAIL":
        print(f"       expected allowed={expect_allowed}, got allowed={allowed}: {reason}")

print("\nAccess Control Tests\n" + "─" * 40)

test("sales_ops can access pipeline_value",      "sales_ops", "pipeline_value",  True)
test("sales_ops can access active_accounts",     "sales_ops", "active_accounts", True)
test("sales_ops CANNOT access monthly_revenue",  "sales_ops", "monthly_revenue", False)
test("sales_ops CANNOT access usage_by_plan",    "sales_ops", "usage_by_plan",   False)
test("finance can access monthly_revenue",       "finance",   "monthly_revenue", True)
test("unknown role is always denied",            "unknown",   "pipeline_value",  False)

print("─" * 40 + "\n")
