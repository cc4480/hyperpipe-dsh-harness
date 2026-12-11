"""Provider selection tests (OS-agnostic update, 2026-12-08).

PC_BRIDGE_PROVIDER, when set, wins exactly as it always has. When it is
UNSET, the provider is auto-detected from the host OS: Windows ->
'windows', Linux -> 'linux', anything else is a loud RuntimeError —
never a silent wrong-platform provider.
"""
import importlib
import platform

import pytest


@pytest.fixture(autouse=True)
def _restore_registry(monkeypatch):
    """The registry caches the loaded provider in module globals, which
    monkeypatch does not restore: reload it once more under the real env,
    or the linux/windows provider these tests load leaks into every later
    test (real filesystem searches, real desktop calls)."""
    yield
    monkeypatch.undo()
    import seams.registry as registry
    importlib.reload(registry)


def _fresh_registry(monkeypatch, provider_env, system):
    if provider_env is None:
        monkeypatch.delenv("PC_BRIDGE_PROVIDER", raising=False)
    else:
        monkeypatch.setenv("PC_BRIDGE_PROVIDER", provider_env)
    monkeypatch.setattr(platform, "system", lambda: system)
    import seams.registry as registry
    importlib.reload(registry)
    return registry


def test_env_override_wins_on_any_os(monkeypatch):
    registry = _fresh_registry(monkeypatch, "mock", "Linux")
    assert registry.active_provider() == "mock"


def test_unset_env_detects_linux(monkeypatch):
    registry = _fresh_registry(monkeypatch, None, "Linux")
    assert registry.active_provider() == "linux"


def test_unset_env_detects_windows(monkeypatch):
    registry = _fresh_registry(monkeypatch, None, "Windows")
    assert registry.active_provider() == "windows"


def test_unset_env_unknown_os_is_loud(monkeypatch):
    registry = _fresh_registry(monkeypatch, None, "Darwin")
    with pytest.raises(RuntimeError):
        registry.active_provider()


def test_invalid_env_value_is_loud(monkeypatch):
    registry = _fresh_registry(monkeypatch, "plan9", "Linux")
    with pytest.raises(RuntimeError):
        registry.resolve("system_info")


def test_unset_env_resolves_linux_tools(monkeypatch):
    registry = _fresh_registry(monkeypatch, None, "Linux")
    fn = registry.resolve("system_info")
    assert callable(fn)
    assert registry.active_provider() == "linux"
    assert fn()["system"] == "Linux"
