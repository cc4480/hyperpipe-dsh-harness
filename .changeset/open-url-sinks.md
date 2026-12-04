---
"@openuidev/react-ui": patch
"@openuidev/a2ui": patch
"@openuidev/assistant-ui": patch
---

Security: open URL actions only after a scheme check. `OpenUIChat` now opens `open_url` actions through `safeOpenUrl` (which also adds `noopener,noreferrer`), and the A2UI `Renderer` and assistant-ui `OpenUIPresent` drop `javascript:`, `data:`, `vbscript:` and `file:` URLs before calling `window.open` or `onOpenUrl`.
