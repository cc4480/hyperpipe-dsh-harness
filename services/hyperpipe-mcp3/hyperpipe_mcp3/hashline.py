"""Hash-anchored line editing (LINE#HASH), sub-100ms diagnostics, and atomic rollback snapshots."""

from __future__ import annotations

import ast
import hashlib
import os
import tempfile
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Tuple

# Unambiguous 16-character alphabet modeled on Oh My Pi / pi-hashline-edit
HASH_ALPHABET = "ZPMQVRWSNKTXJBYH"


def line_hash(text: str, length: int = 2) -> str:
    """Deterministic short content hash for a single line (ignores trailing newline)."""
    digest = hashlib.blake2b(text.rstrip("\r\n").encode("utf-8"), digest_size=4).digest()
    chars = []
    val = int.from_bytes(digest, "big")
    for _ in range(length):
        chars.append(HASH_ALPHABET[val & 0xF])
        val >>= 4
    return "".join(chars)


def format_hashline(content: str, hash_len: int = 2) -> str:
    """Prefixes every 1-indexed line with `LINE#HASH: ` for exact anchor addressing."""
    lines = content.splitlines()
    width = max(2, len(str(len(lines))))
    out = []
    for idx, ln in enumerate(lines, start=1):
        h = line_hash(ln, hash_len)
        out.append(f"{idx:>{width}}#{h}: {ln}")
    return "\n".join(out)


def search_hashline(repo_root: Path, pattern: str, hash_len: int = 2) -> List[Dict[str, Any]]:
    """Returns matching lines WITH `LINE#HASH` anchors, closing grep-to-edit without a separate read."""
    matches: List[Dict[str, Any]] = []
    for p in sorted(repo_root.rglob("*.py")):
        rel = p.relative_to(repo_root).as_posix()
        for idx, ln in enumerate(p.read_text(encoding="utf-8").splitlines(), start=1):
            if pattern in ln:
                h = line_hash(ln, hash_len)
                matches.append({"path": rel, "anchor": f"{idx}#{h}", "line": idx, "text": ln})
    return matches


def quick_static_diagnostics(file_path: Path, content: str) -> List[str]:
    """Sub-100ms syntax diagnostic run immediately inside every write/edit response."""
    if file_path.suffix == ".py":
        try:
            ast.parse(content, filename=str(file_path))
            return []
        except SyntaxError as exc:
            return [f"SyntaxError line {exc.lineno}: {exc.msg}"]
    return []


class HashlineEditor:
    """
    Strict hash-anchored file editor with:
    - Verifiable LINE#HASH anchors (catches stale reads with [E_STALE_ANCHOR])
    - Patch-prefix rejection ([E_INVALID_PATCH])
    - 3-strike identical no-op loop guard ([E_NOOP_LOOP])
    - Bottom-up edit application + atomic temp-file-then-rename write
    - Pre-edit byte snapshot returning a <5ms compensating `revert_fn`
    - Immediate sub-100ms static syntax diagnostics in the return payload
    """

    def __init__(self, hash_len: int = 2):
        self.hash_len = hash_len
        self._noop_history: Dict[str, int] = {}

    def apply_edits(
        self,
        file_path: Path,
        edits: List[Dict[str, Any]],
    ) -> Tuple[Dict[str, Any], Optional[Callable[[], None]]]:
        if not file_path.exists():
            raise FileNotFoundError(f"File not found: {file_path}")

        original_bytes = file_path.read_bytes()
        original_text = original_bytes.decode("utf-8")
        lines = original_text.splitlines()
        trailing_nl = original_text.endswith("\n")

        # Validate all anchors against pre-edit snapshot first
        parsed_ops: List[Tuple[int, int, str, List[str]]] = []
        for ed in edits:
            op = ed.get("op", "replace")
            pos = str(ed.get("pos", ""))
            end_pos = str(ed.get("end_pos", pos))
            new_lines = ed.get("lines", [])

            for ln in new_lines:
                if ln.startswith(("+++ ", "--- ", "@@ ")) or ("#" in ln[:8] and ": " in ln[:12]):
                    raise ValueError("[E_INVALID_PATCH] Patch contains diff/hashline prefixes; send literal code.")

            start_idx, start_hash = self._parse_anchor(pos)
            end_idx, end_hash = self._parse_anchor(end_pos)
            if start_idx < 1 or end_idx > len(lines) or start_idx > end_idx:
                raise ValueError(f"[E_STALE_ANCHOR] Anchor range {pos}..{end_pos} out of bounds (file has {len(lines)} lines).")
            if line_hash(lines[start_idx - 1], self.hash_len) != start_hash:
                raise ValueError(f"[E_STALE_ANCHOR] Line {start_idx} changed; re-read file before editing.")
            if line_hash(lines[end_idx - 1], self.hash_len) != end_hash:
                raise ValueError(f"[E_STALE_ANCHOR] End line {end_idx} changed; re-read file before editing.")
            parsed_ops.append((start_idx, end_idx, op, list(new_lines)))

        # Apply bottom-up so earlier line indices stay valid
        parsed_ops.sort(key=lambda x: x[0], reverse=True)
        updated_lines = list(lines)
        for start_idx, end_idx, op, new_lines in parsed_ops:
            if op == "replace":
                updated_lines[start_idx - 1 : end_idx] = new_lines
            elif op == "insert_after":
                updated_lines[end_idx:end_idx] = new_lines
            elif op == "delete":
                del updated_lines[start_idx - 1 : end_idx]
            else:
                raise ValueError(f"Unsupported hashline op: {op}")

        new_text = "\n".join(updated_lines) + ("\n" if trailing_nl else "")
        key = str(file_path.resolve())
        if new_text == original_text:
            self._noop_history[key] = self._noop_history.get(key, 0) + 1
            if self._noop_history[key] >= 3:
                raise RuntimeError("[E_NOOP_LOOP] 3 consecutive identical no-op edits blocked.")
            return {"ok": True, "changed": False, "diagnostics": []}, None

        self._noop_history[key] = 0

        # Atomic write via temp-file-then-rename after re-verifying disk snapshot
        if file_path.read_bytes() != original_bytes:
            raise RuntimeError("[E_FILE_CHANGED] Concurrent external modification detected before write.")

        fd, tmp_name = tempfile.mkstemp(dir=str(file_path.parent), prefix=".hp_tmp_")
        try:
            with os.fdopen(fd, "wb") as f:
                f.write(new_text.encode("utf-8"))
            os.replace(tmp_name, file_path)
        except Exception:
            if os.path.exists(tmp_name):
                os.unlink(tmp_name)
            raise

        def _revert() -> None:
            rfd, rtmp = tempfile.mkstemp(dir=str(file_path.parent), prefix=".hp_rev_")
            with os.fdopen(rfd, "wb") as rf:
                rf.write(original_bytes)
            os.replace(rtmp, file_path)

        diags = quick_static_diagnostics(file_path, new_text)
        return {
            "ok": True,
            "changed": True,
            "path": str(file_path),
            "diagnostics": diags,
            "updated_preview": format_hashline(new_text, self.hash_len)[:1500],
        }, _revert

    @staticmethod
    def _parse_anchor(anchor: str) -> Tuple[int, str]:
        if "#" not in anchor:
            raise ValueError(f"[E_INVALID_PATCH] Expected LINE#HASH anchor, got '{anchor}'")
        num_s, h = anchor.split("#", 1)
        return int(num_s.strip()), h.strip()
