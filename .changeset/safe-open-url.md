---
"@openuidev/lang-core": minor
"@openuidev/react-lang": minor
---

Security: `@OpenUrl(...)` steps and legacy `open_url` action objects whose URL uses a `javascript:`, `data:`, `vbscript:` or `file:` scheme (including control-character tricks such as `java\tscript:`) no longer reach `onAction`. The model writes these URLs, so a prompt-injected program could otherwise have the host open a script URL. The step becomes a no-op and the plan's other steps still run. Safe URLs are passed on trimmed.

New `safeUrl(url)` helper in lang-core returns the trimmed URL when it is safe to open, otherwise `undefined`.
