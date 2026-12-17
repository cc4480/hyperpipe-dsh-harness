#!/usr/bin/env python3
"""Verify the HyperPipe-MCP3 sidecar boundary: vendored bytes, worker identity, version pin.

Three invariants, all enforced by exit code (non-zero on the first violation):

1. Every file under ``hyperpipe_mcp3/`` matches the sha256 recorded in
   ``upstream-manifest.json`` — nobody hand-edited the vendored upstream logic.
2. The file set is exactly the manifest: a new ``*.py`` inside the vendored
   package is a boundary violation, not an extension point.
3. ``hyperpipe_worker.py`` equals ``sandbox_os._WORKER_CODE`` with leading
   newlines stripped. The TypeScript host (``packages/hyperpipe/sandbox``)
   spawns this file, and the Python ``OSSandboxedExecutor`` spawns
   ``_WORKER_CODE`` through ``python -c``; both peers must be the same
   program or the NDJSON contract silently diverges.

Usage:
    python3 scripts/verify_vendored.py [--quiet]
"""

from __future__ import annotations

import ast
import hashlib
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "upstream-manifest.json"
VERSION = ROOT / "VERSION"
PYPROJECT = ROOT / "pyproject.toml"
VENDORED = ROOT / "hyperpipe_mcp3"
WORKER = ROOT / "hyperpipe_worker.py"


class BoundaryViolation(RuntimeError):
    """The vendored sidecar boundary no longer holds."""


def _sha256(path: pathlib.Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _pyproject_version() -> str:
    for line in PYPROJECT.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if stripped.startswith("version = "):
            return stripped.split("=", 1)[1].strip().strip('"')
    raise BoundaryViolation("pyproject.toml declares no version")


def _worker_code_from_vendored() -> str:
    """Recover the ``_WORKER_CODE`` literal from the vendored sandbox_os module."""
    source = (VENDORED / "sandbox_os.py").read_text(encoding="utf-8")
    for node in ast.parse(source).body:
        if not isinstance(node, ast.Assign):
            continue
        if not any(getattr(target, "id", None) == "_WORKER_CODE" for target in node.targets):
            continue
        value = ast.literal_eval(node.value)
        if not isinstance(value, str):
            raise BoundaryViolation("sandbox_os._WORKER_CODE is not a string literal")
        return value
    raise BoundaryViolation("sandbox_os.py no longer defines _WORKER_CODE")


def verify() -> dict[str, object]:
    """Check every invariant and return the facts a caller reports on success."""
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))

    pinned = VERSION.read_text(encoding="utf-8").strip()
    declared = _pyproject_version()
    if not pinned or pinned != declared or pinned != manifest["version"]:
        raise BoundaryViolation(
            f"version pin drifts: VERSION={pinned!r} pyproject={declared!r} manifest={manifest['version']!r}"
        )

    recorded: dict[str, str] = {name: entry["sha256"] for name, entry in manifest["vendored"].items()}
    actual_files = sorted(path.relative_to(ROOT).as_posix() for path in VENDORED.glob("*.py"))
    if sorted(recorded) != actual_files:
        added = sorted(set(actual_files) - set(recorded))
        missing = sorted(set(recorded) - set(actual_files))
        raise BoundaryViolation(f"vendored file set changed (added={added} missing={missing})")
    for name, expected in recorded.items():
        actual = _sha256(ROOT / name)
        if actual != expected:
            raise BoundaryViolation(f"vendored file edited: {name} (expected {expected}, actual {actual})")

    worker_actual = _sha256(WORKER)
    if worker_actual != manifest["worker"]["sha256"]:
        raise BoundaryViolation(
            f"worker sha256 drift: {WORKER.name} (expected {manifest['worker']['sha256']}, actual {worker_actual})"
        )
    embedded = _worker_code_from_vendored().lstrip("\n")
    if embedded != WORKER.read_text(encoding="utf-8"):
        raise BoundaryViolation("hyperpipe_worker.py is not byte-identical to sandbox_os._WORKER_CODE")

    return {
        "version": pinned,
        "vendored_files": len(recorded),
        "worker_sha256": worker_actual,
        "worker_matches_embedded": True,
    }


def main(argv: list[str]) -> int:
    quiet = "--quiet" in argv
    try:
        facts = verify()
    except BoundaryViolation as violation:
        print(f"hyperpipe-mcp3 boundary FAILED: {violation}", file=sys.stderr)
        return 1
    if not quiet:
        print(
            "hyperpipe-mcp3 boundary OK: "
            f"v{facts['version']}, {facts['vendored_files']} vendored modules, "
            f"worker sha256 {str(facts['worker_sha256'])[:12]}… == sandbox_os._WORKER_CODE"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
