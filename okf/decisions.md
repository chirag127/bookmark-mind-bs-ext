---
type: Reference
description: Key design, hosting, and repository decisions for BookmarkMind.
tags: [decisions, hosting, security]
generated: { by: claude-code, at: 2026-12-10 }
verified: 2026-12-10
---

# Decisions

- No build step: the extension is plain ESM JavaScript in `extension/` loaded directly by Chromium browsers.
- Bring your own key (BYOK): all 13 built-in providers and custom endpoints go through one OpenAI-compatible adapter (`extension/lib/providers/adapter.js`).
- Single provider catalog: `extension/lib/providers/registry.js` drives provider docs via `pnpm run docs`.
- Encrypted key storage: API keys are encrypted with AES-GCM (`keyStore.js`) before storage in `chrome.storage.sync`.
- Functional folder taxonomy: bookmarks group by site function rather than vendor.
- Umbrella hosting: the dead standalone Cloudflare Pages project (`bookmark-mind.oriz.in`, `wrangler.toml`, `CNAME`, `.github/workflows/deploy.yml`) was removed when source was restored from `d641256` on 2026-12-10. Public docs, screenshots, and privacy/terms pages live on the `chirag127/browser-extensions` umbrella site (<https://browser-extensions-buj.pages.dev/bookmark-mind/>).
- Legacy Dagger (`dagger.json`) and MegaLinter (`.github/workflows/megalinter.yml`, `.mega-linter.yml`) configs were dropped on restore; native GitHub Actions CI (`ci.yml` -> `chirag127/workflows/.github/workflows/ci-browser-ext.yml@main`) replaces them.
- Source restoration: commit `a9d6216` had removed tracked source files during a VM migration. Source was restored on `main` from `d641256` (identical tree to `e055f1c`) on 2026-12-10.
