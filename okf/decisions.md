---
type: Reference
description: Design decisions evident in the BookmarkMind source.
tags: [decisions]
generated: { by: claude-code, at: 2026-12-07 }
---

# Decisions

- No build step. The extension is plain JavaScript loaded as-is.
- Bring your own key. Only OpenAI-compatible APIs, so one adapter covers all providers.
- `registry.js` is the single provider catalog. Docs are generated from it with `pnpm run docs`.
- Keys are encrypted with AES-GCM before sync storage.
- Folders group by function, not by vendor (for example "Tools > File Tools > Cloud Storage").
- No server and no telemetry. Bookmarks leave the device only to the configured provider.
- Source was removed from HEAD in `eb77e57`; `d641256` keeps the last full tree.
