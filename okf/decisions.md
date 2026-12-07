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
- No own server and no telemetry [GUESS: not audited]. Bookmark data goes to the configured LLM provider, but the extension also fetches every bookmarked URL to read live page titles (`aiProcessor._enrichBatchWithTitles`) and to resolve redirects (`redirectResolver.js`). `docs/PRIVACY.md` also lists open-tab titles as data that is read.
- Source was removed in `eb77e57`; later commits are docs only. `d641256` keeps the last full tree.
