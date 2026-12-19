#!/usr/bin/env python3
"""Verify the DeepAI models are visible (and optionally working) in DSH web.

Uses only the Python standard library. Never prints the DSH login URL or token.
Exit 0 on success, 1 on a failed check.
"""
from __future__ import annotations

import argparse
import http.cookiejar
import json
import os
import sys
import tempfile
import time
import urllib.request
import uuid

BASE = "http://127.0.0.1:7790"
LOGIN_URL_FILE = "/home/celos/src/best-dsh/.dsh-home/login-url.txt"
EXPECTED = [
    "deepseek-v4.1-flash",
    "deepseek-v4.1-flash-fast",
    "deepseek-v4.1-flash-1214",
]


def build_opener() -> urllib.request.OpenerDirector:
    jar = http.cookiejar.MozillaCookieJar()
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
    with open(LOGIN_URL_FILE, encoding="utf-8") as handle:
        url = handle.read().strip()
    if not url:
        raise RuntimeError("login URL file is empty")
    with opener.open(url, timeout=15) as response:
        response.read()
    return opener


def rpc(opener: urllib.request.OpenerDirector, method: str, args: dict, timeout: int = 60):
    body = json.dumps(
        {
            "type": "client-request",
            "rpcId": f"verify-{uuid.uuid4()}",
            "method": method,
            "payload": {"args": args},
        }
    ).encode()
    request = urllib.request.Request(
        f"{BASE}/api/{method}",
        data=body,
        headers={"content-type": "application/json"},
        method="POST",
    )
    with opener.open(request, timeout=timeout) as response:
        data = json.load(response)
    result = data.get("result") or {}
    if not result.get("ok"):
        raise RuntimeError(f"{method} failed: {json.dumps(result)[:800]}")
    return result.get("value")


def check_catalog(opener) -> None:
    catalog = rpc(opener, "models/catalog", {})
    routable = catalog.get("routableProviders", [])
    failures = catalog.get("failures", [])
    groups = {group.get("id"): group for group in catalog.get("groups", [])}
    deepai = groups.get("deepai", {})
    models = [model.get("id") for model in deepai.get("models", [])]
    print("routableProviders:", routable)
    print("deepai models:", models)
    print("failures:", failures)
    if "deepai" not in routable:
        raise RuntimeError("deepai is not in routableProviders")
    if failures:
        raise RuntimeError(f"catalog reported failures: {failures}")
    missing = [model for model in EXPECTED if model not in models]
    if missing:
        raise RuntimeError(f"deepai models missing: {missing}")


def check_prompt(opener, model: str) -> None:
    created = rpc(opener, "session/create", {"request": {}})
    session_id = created["sessionId"]
    rpc(
        opener,
        "session/selectModel",
        {
            "request": {
                "sessionId": session_id,
                "provider": "deepai",
                "model": model,
                "reasoningEffort": "low",
            }
        },
    )
    prompt_text = f"Reply with exactly: DSH_VERIFY_{uuid.uuid4().hex[:6]}"
    marker = prompt_text.split(": ", 1)[1]
    rpc(
        opener,
        "session/prompt",
        {
            "request": {
                "requestId": str(uuid.uuid4()),
                "sessionId": session_id,
                "mode": "queue",
                "content": [{"type": "text", "text": prompt_text}],
            }
        },
    )
    print("session started:", session_id, "model:", model)
    deadline = time.time() + 180
    while time.time() < deadline:
        page = rpc(
            opener,
            "session/page",
            {"request": {"address": {"kind": "session", "sessionId": session_id}, "maxMessages": 20}},
        )
        texts: list[str] = []
        turn_end: dict | None = None
        for record in page.get("records", []):
            if record.get("type") != "event":
                continue
            event = record.get("event", {})
            if event.get("type") == "assistant/message":
                data = event.get("data", {})
                message = data.get("message", {}) if isinstance(data, dict) else {}
                for block in message.get("content", []) or []:
                    if isinstance(block, dict) and block.get("type") == "text":
                        texts.append(block.get("text", ""))
            elif event.get("type") == "turn/end":
                turn_end = event.get("data", {})
        if texts:
            joined = "\n".join(texts)
            print("assistant text:", repr(joined)[:400])
            if marker not in joined:
                raise RuntimeError("assistant replied but did not contain the requested marker")
            if turn_end is not None:
                reason = turn_end.get("reason", {}) if isinstance(turn_end, dict) else {}
                if isinstance(reason, dict) and reason.get("kind") != "completed":
                    raise RuntimeError(f"turn ended abnormally: {turn_end}")
            print("prompt test: OK")
            return
        if turn_end is not None:
            raise RuntimeError(f"turn ended without assistant text: {turn_end}")
        time.sleep(3)
    raise RuntimeError("timed out waiting for the assistant reply")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--prompt", action="store_true", help="also run a real prompt through DSH")
    parser.add_argument("--model", default="deepseek-v4.1-flash-1214")
    args = parser.parse_args()

    if not os.path.exists(LOGIN_URL_FILE):
        print(f"missing login URL file: {LOGIN_URL_FILE}", file=sys.stderr)
        return 1
    try:
        opener = build_opener()
        check_catalog(opener)
        if args.prompt:
            check_prompt(opener, args.model)
    except Exception as error:  # noqa: BLE001 - concise diagnosis for an agent
        print(f"verify failed: {error}", file=sys.stderr)
        return 1
    print("verify: OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
