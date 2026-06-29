"""
Audit logging: append-only JSONL file.
Records every tool call with role, action, inputs, and outcome.
"""

import json
import os
from datetime import datetime

LOG_DIR = os.path.join(os.path.dirname(__file__), "..", "logs")
LOG_FILE = os.path.join(LOG_DIR, "audit.jsonl")


def _ensure_log_dir():
    os.makedirs(LOG_DIR, exist_ok=True)


def log_event(role: str, action: str, inputs: dict, success: bool, message: str = ""):
    """
    Append one event to the audit log.
    Writes a JSONL line with: timestamp, role, action, inputs, success, message.
    Never raises — log failures are silently swallowed.
    """
    try:
        _ensure_log_dir()
        entry = {
            "timestamp": datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
            "role": role,
            "action": action,
            "inputs": inputs,
            "success": success,
            "message": message or "",
        }
        with open(LOG_FILE, "a", encoding="utf-8") as fh:
            fh.write(json.dumps(entry) + "\n")
    except Exception:
        pass


def get_recent_events(limit: int = 20) -> list:
    """
    Return the most recent N audit log entries, newest first.
    Skips lines that fail to parse.
    Returns empty list if the file does not exist.
    """
    if not os.path.exists(LOG_FILE):
        return []

    events = []
    try:
        with open(LOG_FILE, "r", encoding="utf-8") as fh:
            for line in fh:
                line = line.strip()
                if not line:
                    continue
                try:
                    events.append(json.loads(line))
                except json.JSONDecodeError:
                    continue
    except Exception:
        return []

    return list(reversed(events[-limit:]))


def clear_log():
    """For testing: wipe the audit log."""
    if os.path.exists(LOG_FILE):
        os.remove(LOG_FILE)
