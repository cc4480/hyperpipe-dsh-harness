---
name: cap-alterego
description: 'Trigger: "alterego", "control my desktop", "click on screen", "what''s on my screen". See and act on the real desktop: screenshots, window list/control, clipboard, native UI, files, keyboard/mouse, audio, power. Skip when: Anything reachable with shell/file tools; UI Automation (uia_*) does not exist on Linux; web pages belong to the browser/CDP tools.'
---

# alterego — desktop-control

See and act on the real desktop: screenshots, window list/control, clipboard, native UI, files, keyboard/mouse, audio, power.

## Order of operations

1. `desktop_state` — one call: windows, focus, screenshot
2. `screenshot` — visual detail when desktop_state is not enough
3. `list_windows` — pick a window handle for actions
4. `focus_window` — then type_text / hotkey / mouse_click
5. `read_file` — then write_file / edit_file for file work
6. `desktop_state` — re-read to verify the action landed

## Start here

| tool | what it does |
|---|---|
| `desktop_state` | One call: windows, focused window, its UI elements, screenshot. |
| `screenshot` | Capture the primary monitor as PNG (base64) |
| `list_windows` | List visible windows: handle, pid, title |
| `read_file` | Read a UTF-8 text file (<=1MB) |
| `shell_exec` | Run a command in cmd.exe |
| `type_text` | Type text into the focused window |

## Gates

- Keyboard/mouse needs the input-group + ydotoold setup; without it those tools raise the setup instruction.
- uia_* is Windows-only and unsupported here.
- Always verify after acting.

## Rules

- Do not use this app when: Anything reachable with shell/file tools; UI Automation (uia_*) does not exist on Linux; web pages belong to the browser/CDP tools.
- 109 tools. Window control is KWin-specific (KDE Wayland).
- Keyboard/mouse injection needs the one-time input-group + ydotoold setup; without it type_text/hotkey/mouse raise that instruction.
- web_search here duplicates webcrawl's; prefer webcrawl for research.
- Hot reload is on by default (hot_reload status|trigger).

## Wiring

- upstream `alterego` — 109 tools, 108 unique names
- docs: `/home/celos/super-anything/repos/alterego/pc-agent/README.md`
- discover: `codemode.search("alterego")` -> `describe` -> `execute`
- overlaps: `webcrawl-anything` — same or overlapping tool names; choose by server prefix
