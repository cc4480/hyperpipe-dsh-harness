"""Command-level allow/deny rules for shell tools.

Rules live in %APPDATA%/pc-mcp-bridge/command_rules.json:
    {"allow": ["git *", "npm test"], "deny": ["rm -rf *", "format *"]}

Deny patterns are checked first (deny wins). Then allow patterns.

Fail closed (AUDIT H6): a missing, unreadable, invalid-JSON, or
non-object rules file denies every shell command ("no rules configured
- denied by default"). A valid file with empty allow/deny lists keeps
the legacy explicit "no rules configured" semantics (everything
allowed) — create command_rules.json with a deny or allow pattern to
engage enforcement.
Patterns use fnmatch (* wildcards), matched case-insensitively against
the normalized command string.

Enforced via a PreToolUse hook on shell_exec and shell_pwsh — see
register() below, auto-registered from hooks.py.
"""
import fnmatch
import json
import os
from pathlib import Path


def rules_path() -> Path:
    base = Path(os.environ.get("APPDATA", os.path.expanduser("~")))
    return base / "pc-mcp-bridge" / "command_rules.json"


def load_rules() -> dict | None:
    """Read the rules file. Returns {"allow": [...], "deny": [...]}.

    Fail closed (AUDIT H6): missing/unreadable file, invalid JSON,
    non-object top level, or non-list allow/deny -> None, which
    check_command() turns into a deny. A valid file with empty lists
    returns empty rules (explicit no-rules semantics, distinct from
    a missing/invalid file).
    """
    try:
        raw = rules_path().read_text(encoding="utf-8")
        data = json.loads(raw)
    except (OSError, ValueError):
        return None
    if not isinstance(data, dict):
        return None
    allow = data.get("allow", []) or []
    deny = data.get("deny", []) or []
    if not isinstance(allow, list) or not isinstance(deny, list):
        return None
    return {"allow": [str(p) for p in allow],
            "deny": [str(p) for p in deny]}


def _normalize(cmd: str) -> str:
    """Collapse whitespace and lowercase for matching."""
    return " ".join(str(cmd).split()).lower()


def check_command(cmd: str) -> tuple[bool, str]:
    """Check a command against the rules.

    Returns (allowed, reason). Deny patterns win over allow patterns.
    Missing/invalid rules file -> deny (fail closed, AUDIT H6).
    Valid file with empty lists -> allow ("no rules configured").
    """
    rules = load_rules()
    if rules is None:
        return False, "no rules configured - denied by default"
    if not rules["allow"] and not rules["deny"]:
        return True, "no rules configured"
    norm = _normalize(cmd)
    for pattern in rules["deny"]:
        if fnmatch.fnmatch(norm, _normalize(pattern)):
            return False, (f"command denied by rule: {pattern!r} "
                           f"matched {cmd[:80]!r}")
    if rules["allow"]:
        for pattern in rules["allow"]:
            if fnmatch.fnmatch(norm, _normalize(pattern)):
                return True, f"command allowed by rule: {pattern!r}"
        return False, (f"command not in allow list: {cmd[:80]!r} "
                       "(allow list is non-empty, default deny)")
    return True, "no deny rule matched"


def _pre_tool_use_hook(tool_name: str, args: dict):
    """PreToolUse hook: deny shell commands matching deny patterns."""
    cmd = args.get("command", args.get("script", ""))
    if not cmd:
        return "allow"
    allowed, reason = check_command(str(cmd))
    if not allowed:
        return "deny", reason
    return "allow"


def register() -> None:
    """Register the command-rules PreToolUse hook for shell tools."""
    import hooks
    hooks.register_hook("PreToolUse", "shell_exec", _pre_tool_use_hook,
                        name="command_rules")
    hooks.register_hook("PreToolUse", "shell_pwsh", _pre_tool_use_hook,
                        name="command_rules")
