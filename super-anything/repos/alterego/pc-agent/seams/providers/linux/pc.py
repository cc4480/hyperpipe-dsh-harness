"""Linux PC awareness and control.

Native tools use psutil, notify-send, wpctl (PipeWire) or pactl, loginctl,
and pw-record. Every write-side tool goes through the same approval gate as
the Windows provider; a missing backend raises rather than pretending.
"""
import base64
import io
import os
import subprocess
import time
import wave

import psutil

from approval import request_approval
from seams.providers.linux import (
    active_window_raw, run, which, window_id)


def _approved(tool: str, summary: str) -> None:
    from tool_profiles import approval_tier
    if not request_approval(f"[{tool}]\n{summary}", tier=approval_tier(tool),
                            tool_name=tool):
        raise PermissionError("denied by local approval (or timed out)")


def active_window() -> dict:
    a = active_window_raw()
    if not a:
        raise RuntimeError("no active window (nothing focused)")
    pid = int(a.get("pid") or 0)
    try:
        proc = psutil.Process(pid).name() if pid else ""
    except (psutil.Error, ValueError):
        proc = ""
    return {"hwnd": window_id(a["uuid"]), "title": a.get("title") or "",
            "pid": pid, "process": proc}


def _session_idle_us() -> int | None:
    """Idle time from logind when the session advertises it."""
    rc, out, _ = run(
        ["busctl", "--user", "get-property", "org.freedesktop.login1",
         "/org/freedesktop/login1/session/auto",
         "org.freedesktop.login1.Session", "IdleHint"], timeout=5)
    if rc != 0:
        return None
    idle_hint = out.strip().endswith("true")
    rc, out, _ = run(
        ["busctl", "--user", "get-property", "org.freedesktop.login1",
         "/org/freedesktop/login1/session/auto",
         "org.freedesktop.login1.Session", "IdleSinceHint"], timeout=5)
    if rc != 0:
        return None
    try:
        since_us = int(out.strip().split()[-1])
    except (ValueError, IndexError):
        return None
    if not idle_hint:
        return 0
    if since_us <= 0:
        return None
    return max(0, int(time.time() * 1_000_000) - since_us)


def idle_seconds() -> dict:
    us = _session_idle_us()
    if us is None:
        raise RuntimeError(
            "idle time unavailable: this session does not report IdleHint "
            "over logind (Wayland limitation)")
    return {"idle_seconds": us // 1_000_000}


def list_processes(offset: int = 0, limit: int = 0) -> dict:
    procs = []
    for p in psutil.process_iter(["pid", "name", "ppid"]):
        try:
            info = p.info
            procs.append({"pid": info["pid"], "exe": info["name"] or "",
                          "parent": info.get("ppid") or 0})
        except psutil.Error:
            continue
    procs.sort(key=lambda p: (p["exe"].lower(), p["pid"]))
    total = len(procs)
    offset = max(0, int(offset or 0))
    page = procs[offset:] if not limit else procs[offset:offset + max(0, int(limit))]
    return {"count": len(page), "processes": page, "total": total,
            "offset": offset}


def notify(title: str, message: str, timeout_s: int = 5) -> dict:
    if not isinstance(title, str) or not isinstance(message, str):
        raise ValueError("title and message must be strings")
    if not title.strip() or not message.strip():
        raise ValueError("title and message must be non-empty")
    timeout_s = max(1, min(int(timeout_s), 30))
    _approved("notify", f"Show notification:\n{title}\n{message}")
    exe = which("notify-send")
    if not exe:
        raise RuntimeError("notify-send is not installed (libnotify-bin)")
    rc, _, err = run([exe, "-t", str(timeout_s * 1000),
                      title[:120], message[:250]], timeout=15)
    if rc != 0:
        raise RuntimeError("notify-send failed: %s" % err.strip())
    return {"notified": True, "title": title}


def speak(text: str) -> dict:
    if not isinstance(text, str) or not text.strip():
        raise ValueError("text must be a non-empty string")
    text = text[:500]
    _approved("speak", f"Speak aloud:\n{text[:300]}")
    for exe_name, args in (("spd-say", ["-w"]), ("espeak-ng", []),
                           ("espeak", [])):
        exe = which(exe_name)
        if exe:
            rc, _, err = run([exe, *args, text], timeout=60)
            if rc != 0:
                raise RuntimeError("%s failed: %s" % (exe_name, err.strip()))
            return {"spoken_chars": len(text)}
    raise RuntimeError(
        "no speech backend: install spd-say (speech-dispatcher) or espeak-ng")


_RECORD_RATE = 16000
_RECORD_CHANNELS = 1


def record_audio(duration_s: int = 5, device: str = None) -> dict:
    duration_s = int(duration_s)
    if not 1 <= duration_s <= 30:
        raise ValueError("duration_s must be 1-30")
    _approved("record_audio",
              "Record the microphone for %ss%s" %
              (duration_s, (" from " + device) if device else ""))
    backend = None
    if which("pw-record"):
        backend = "pw-record"
        target = device or "@DEFAULT_AUDIO_SOURCE@"
        cmd = ["pw-record", "--rate", str(_RECORD_RATE),
               "--channels", str(_RECORD_CHANNELS), "--target", target, "-"]
    elif which("arecord"):
        backend = "arecord"
        cmd = ["arecord", "-q", "-f", "S16_LE", "-r", str(_RECORD_RATE),
               "-c", str(_RECORD_CHANNELS), "-t", "wav"]
        if device:
            cmd += ["-D", device]
    else:
        raise RuntimeError(
            "no audio capture backend: install pipewire-utils (pw-record) "
            "or alsa-utils (arecord)")
    try:
        proc = subprocess.run(cmd, capture_output=True,
                              timeout=duration_s + 10)
    except subprocess.TimeoutExpired:
        raise RuntimeError("audio capture timed out")
    raw = proc.stdout
    if backend == "pw-record":
        # pw-record writes raw PCM to a pipe; wrap it in a WAV container.
        buf = io.BytesIO()
        with wave.open(buf, "wb") as wf:
            wf.setnchannels(_RECORD_CHANNELS)
            wf.setsampwidth(2)
            wf.setframerate(_RECORD_RATE)
            wf.writeframes(raw)
        wav_bytes = buf.getvalue()
    else:
        wav_bytes = raw
    if not wav_bytes:
        raise RuntimeError("capture returned no audio")
    with wave.open(io.BytesIO(wav_bytes), "rb") as wf:
        frames = wf.readframes(wf.getnframes())
        rate = wf.getframerate()
        channels = wf.getnchannels()
    import array
    samples = array.array("h")
    samples.frombytes(frames[:len(frames) - (len(frames) % 2)])
    if samples:
        peak_raw = max(max(samples), -min(samples))
        rms_raw = (sum(float(s) * s for s in samples) / len(samples)) ** 0.5
    else:
        peak_raw = rms_raw = 0.0
    peak = min(1.0, peak_raw / 32768.0)
    rms = min(1.0, rms_raw / 32768.0)
    if peak < 0.01:
        raise RuntimeError(
            "silent_capture: peak %.4f is below the 0.01 floor; check the "
            "microphone" % peak)
    return {"wav_base64": base64.b64encode(wav_bytes).decode("ascii"),
            "duration_s": duration_s, "sample_rate": rate,
            "channels": channels, "peak": round(peak, 4),
            "rms": round(rms, 4), "near_silent": False,
            "backend": backend, "device": device or "default"}


def set_volume(level: int) -> dict:
    level = max(0, min(int(level), 100))
    _approved("set_volume", "Set master volume to %d%%" % level)
    if which("wpctl"):
        rc, _, err = run(["wpctl", "set-volume",
                          "@DEFAULT_AUDIO_SINK@", "%d%%" % level], timeout=10)
    elif which("pactl"):
        rc, _, err = run(["pactl", "set-sink-volume",
                          "@DEFAULT_SINK@", "%d%%" % level], timeout=10)
    elif which("amixer"):
        rc, _, err = run(["amixer", "-q", "sset", "Master", "%d%%" % level],
                         timeout=10)
    else:
        raise RuntimeError("no mixer: install pipewire (wpctl), pulseaudio "
                           "(pactl), or alsa-utils (amixer)")
    if rc != 0:
        raise RuntimeError("volume change failed: %s" % err.strip())
    return {"volume": level}


def power(action: str) -> dict:
    actions = ("lock", "sleep", "restart", "shutdown")
    if action not in actions:
        raise ValueError("action must be one of %s" % (actions,))
    _approved("power", "%s this PC now." % action.upper())
    cmd = {
        "lock": ["loginctl", "lock-session"],
        "sleep": ["systemctl", "suspend"],
        "restart": ["systemctl", "reboot"],
        "shutdown": ["systemctl", "poweroff"],
    }[action]
    rc, _, err = run(cmd, timeout=15)
    if rc != 0:
        raise RuntimeError("%s failed: %s" % (" ".join(cmd), err.strip()))
    return {"power": action}


TOOL_MAP = {
    "active_window": active_window,
    "idle_seconds": idle_seconds,
    "list_processes": list_processes,
    "notify": notify,
    "speak": speak,
    "record_audio": record_audio,
    "set_volume": set_volume,
    "power": power,
}
