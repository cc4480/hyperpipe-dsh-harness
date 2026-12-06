"""Zero-dependency OpenAI SSE streaming client, static AST linter, and MCP 2026-07-28 HTTP transport."""

from __future__ import annotations

import ast
import asyncio
import json
import re
import urllib.request
from typing import Any, AsyncIterator, Dict, List, Optional, Set


def lint_codemode_script(code: str, known_tools: Set[str]) -> List[str]:
    """Fast pre-execution static AST linter catching syntax, imports, dunders, and unknown tools."""
    errors: List[str] = []
    indented = "\n".join("    " + ln for ln in code.splitlines())
    wrapped = f"async def __lint__(tools, asyncio):\n{indented}\n"
    try:
        tree = ast.parse(wrapped)
    except SyntaxError as exc:
        return [f"SyntaxError at line {max(1, (exc.lineno or 2) - 1)}: {exc.msg}"]

    for node in ast.walk(tree):
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            errors.append("Forbidden import statement inside Code Mode sandbox")
        elif isinstance(node, ast.Attribute) and node.attr.startswith("__"):
            errors.append(f"Forbidden dunder attribute access: '{node.attr}'")
        elif (
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Attribute)
            and isinstance(node.func.value, ast.Name)
            and node.func.value.id == "tools"
        ):
            if node.func.attr not in known_tools:
                errors.append(f"Unknown tool 'tools.{node.func.attr}' — call search() first")
    return errors


def extract_code_block(text: str) -> Optional[str]:
    m = re.search(r"```(?:python)?\n(.*?)```", text, re.S)
    if m:
        return m.group(1).strip()
    m2 = re.search(r"<execute>\s*(.*?)\s*</execute>", text, re.S)
    if m2:
        return m2.group(1).strip()
    return None


class OpenAISSEClient:
    """Zero-dependency OpenAI-compatible SSE streaming client (llama.cpp / Ollama / vLLM / Cloud)."""

    def __init__(self, base_url: str, model: str, api_key: str = "local-no-key"):
        self.base_url = base_url.rstrip("/")
        self.model = model
        self.api_key = api_key

    async def stream_chat(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.0,
        max_tokens: int = 2048,
        extra_body: Optional[Dict[str, Any]] = None,
    ) -> AsyncIterator[str]:
        loop = asyncio.get_running_loop()
        queue: asyncio.Queue[Optional[str]] = asyncio.Queue()

        body: Dict[str, Any] = {
            "model": self.model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
            "stream": True,
        }
        if extra_body:
            body.update(extra_body)

        def _worker() -> None:
            req = urllib.request.Request(
                f"{self.base_url}/chat/completions",
                data=json.dumps(body).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {self.api_key}",
                    "Accept": "text/event-stream",
                },
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=120) as resp:
                    for raw_line in resp:
                        line = raw_line.decode("utf-8", errors="replace").strip()
                        if not line.startswith("data:"):
                            continue
                        data = line[5:].strip()
                        if data == "[DONE]":
                            break
                        try:
                            chunk = json.loads(data)
                            delta = chunk["choices"][0]["delta"].get("content", "")
                            if delta:
                                loop.call_soon_threadsafe(queue.put_nowait, delta)
                        except (KeyError, IndexError, json.JSONDecodeError):
                            continue
            finally:
                loop.call_soon_threadsafe(queue.put_nowait, None)

        fut = loop.run_in_executor(None, _worker)
        while True:
            token = await queue.get()
            if token is None:
                break
            yield token
        await fut


class MCP2026HttpTransport:
    """Real Streamable HTTP transport for MCP 2026-07-28 (`tools/list` + `tools/call` + SEP-2243 headers)."""

    def __init__(self, endpoint_url: str, bearer_token: Optional[str] = None):
        self.endpoint_url = endpoint_url
        self.bearer_token = bearer_token
        self._req_id = 0

    async def _post_rpc(self, method: str, params: Dict[str, Any], headers: Dict[str, str]) -> Any:
        self._req_id += 1
        rpc_body = {"jsonrpc": "2.0", "id": self._req_id, "method": method, "params": params}
        req_headers = {"Content-Type": "application/json", **headers}
        if self.bearer_token:
            req_headers["Authorization"] = f"Bearer {self.bearer_token}"

        def _post() -> Any:
            req = urllib.request.Request(
                self.endpoint_url,
                data=json.dumps(rpc_body).encode("utf-8"),
                headers=req_headers,
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                if "error" in data:
                    raise RuntimeError(f"MCP error: {data['error']}")
                return data.get("result")

        return await asyncio.to_thread(_post)

    async def list_tools(self) -> Dict[str, Any]:
        headers = {"MCP-Protocol-Version": "2026-07-28", "Mcp-Method": "tools/list"}
        return await self._post_rpc("tools/list", {}, headers)

    async def __call__(self, tool_name: str, args: Dict[str, Any], headers: Dict[str, str]) -> Any:
        return await self._post_rpc("tools/call", {"name": tool_name, "arguments": args}, headers)
