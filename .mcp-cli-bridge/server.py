#!/usr/bin/env python3
"""Minimal stdio MCP server: exposes commands declared in tools.json as MCP tools.

Transport: newline-delimited JSON-RPC 2.0 on stdin/stdout. No third-party deps.
"""
import json
import subprocess
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
ROOT = BASE.parent
PROTOCOL = "2025-06-18"
DEFAULT_TIMEOUT = 60000


def load_spec():
    with open(BASE / "tools.json", encoding="utf-8") as fh:
        return json.load(fh)


def render(template, arguments, params):
    out = template
    for name, spec in params.items():
        if name in arguments:
            value = arguments[name]
        elif "default" in spec:
            value = spec["default"]
        elif spec.get("required"):
            raise ValueError(f"missing required parameter: {name}")
        else:
            continue
        if not isinstance(value, str):
            raise ValueError(f"parameter {name} must be a string")
        allowed = spec.get("enum")
        if allowed is not None and value not in allowed:
            raise ValueError(f"parameter {name} must be one of {allowed}")
        out = out.replace("{{" + name + "}}", value)
    return out


def call_tool(spec, arguments):
    params = spec.get("params", {})
    argv = [render(part, arguments, params) for part in spec["command"]]
    timeout = spec.get("timeoutMs", DEFAULT_TIMEOUT) / 1000.0
    try:
        proc = subprocess.run(argv, cwd=str(ROOT), capture_output=True, text=True, timeout=timeout)
    except FileNotFoundError:
        return {"content": [{"type": "text", "text": f"command not found: {argv[0]}"}], "isError": True}
    except subprocess.TimeoutExpired:
        return {"content": [{"type": "text", "text": f"timed out after {timeout:.0f}s"}], "isError": True}
    text = proc.stdout.strip() or proc.stderr.strip()
    return {"content": [{"type": "text", "text": text}], "isError": proc.returncode != 0}


def handle(msg, spec):
    method = msg.get("method")
    if method == "initialize":
        return {"protocolVersion": PROTOCOL,
                "capabilities": {"tools": {}},
                "serverInfo": {"name": "cli-bridge", "version": "0.1.0"}}
    if method == "ping":
        return {}
    if method == "tools/list":
        tools = []
        for tool in spec["tools"]:
            props = {}
            required = []
            for name, pspec in tool.get("params", {}).items():
                entry = {"type": "string", "description": pspec.get("description", "")}
                if "enum" in pspec:
                    entry["enum"] = pspec["enum"]
                if "default" in pspec:
                    entry["default"] = pspec["default"]
                props[name] = entry
                if pspec.get("required"):
                    required.append(name)
            tools.append({"name": tool["name"], "description": tool["description"],
                          "inputSchema": {"type": "object", "properties": props, "required": required}})
        return {"tools": tools}
    if method == "tools/call":
        params = msg.get("params") or {}
        name = params.get("name")
        tool = next((t for t in spec["tools"] if t["name"] == name), None)
        if tool is None:
            raise ValueError(f"unknown tool: {name}")
        return call_tool(tool, params.get("arguments") or {})
    raise ValueError(f"unsupported method: {method}")


def main():
    spec = load_spec()
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            msg = json.loads(line)
        except json.JSONDecodeError as exc:
            sys.stdout.write(json.dumps({"jsonrpc": "2.0", "id": None,
                                         "error": {"code": -32700, "message": str(exc)}}) + "\n")
            sys.stdout.flush()
            continue
        if "id" not in msg:
            continue
        try:
            result = handle(msg, spec)
            reply = {"jsonrpc": "2.0", "id": msg["id"], "result": result}
        except Exception as exc:
            reply = {"jsonrpc": "2.0", "id": msg["id"],
                     "error": {"code": -32603, "message": str(exc)}}
        sys.stdout.write(json.dumps(reply) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()
