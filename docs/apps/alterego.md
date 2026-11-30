<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# alterego

**desktop-control** · 109 tools (108 unique) · skill `cap-alterego`

**Trigger:** "alterego", "control my desktop", "click on screen", "what's on my screen"

See and act on the real desktop: screenshots, window list/control, clipboard, native UI, files, keyboard/mouse, audio, power.

> Not for: Anything reachable with shell/file tools; UI Automation (uia_*) does not exist on Linux; web pages belong to the browser/CDP tools.

## Start here

| tool | what it does |
|---|---|
| `desktop_state` | One call: windows, focused window, its UI elements, screenshot. |
| `screenshot` | Capture the primary monitor as PNG (base64) |
| `list_windows` | List visible windows: handle, pid, title |
| `read_file` | Read a UTF-8 text file (<=1MB) |
| `shell_exec` | Run a command in cmd.exe |
| `type_text` | Type text into the focused window |

## Recipes

### See and describe the screen

1. `desktop_state` — windows, focus and a screenshot in one call
1. `screenshot` only when you need visual detail
1. `list_windows` to get a handle for an action

### Act on a window

1. `list_windows` then `focus_window`
1. `type_text`, `hotkey` or `mouse_click`
1. `desktop_state` again to verify the action landed

## Rules

- 109 tools. Window control is KWin-specific (KDE Wayland).
- Keyboard/mouse injection needs the one-time input-group + ydotoold setup; without it type_text/hotkey/mouse raise that instruction.
- web_search here duplicates webcrawl's; prefer webcrawl for research.
- Hot reload is on by default (hot_reload status|trigger).

## Gates

- Keyboard/mouse needs the input-group + ydotoold setup; without it those tools raise the setup instruction.
- uia_* is Windows-only and unsupported here.
- Always verify after acting.

## Wiring

- server prefix: `alterego.`
- docs: `/home/celos/super-anything/repos/alterego/pc-agent/README.md`
- discover: `codemode.search("alterego")` then `describe` then `execute`
- overlaps: `webcrawl-anything`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
