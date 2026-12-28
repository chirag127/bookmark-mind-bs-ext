# BookmarkMind Agent Instructions

## Scope

This repository (`chirag127/bookmark-mind-bs-ext`) contains the BookmarkMind Manifest V3 browser extension for organizing bookmarks using BYOK OpenAI-compatible LLMs.

- Default branch: `main`. No long-lived branches; use short-lived branches only for PRs.
- Umbrella site: <https://browser-extensions-buj.pages.dev/bookmark-mind/> (hosted by `chirag127/browser-extensions`).
- Read [okf/index.md](okf/index.md) first for architecture, commands, and decisions.

## Commands

Requires Node 20+ and pnpm (or npm).

- Build: `pnpm run build`
  Healthy output: `No build process needed - pure vanilla JS extension`
- Lint: `pnpm run lint`
  Healthy output: `Checked 26 files in <N>ms. No fixes applied.`
- Test (providers): `pnpm test`
  Healthy output: `Test Suites: 3 passed, 3 total` and `Tests: 37 passed, 37 total`
- Package CWS ZIP: `pnpm run package`
  Healthy output: writes `dist/bookmarkmind-v<version>.zip`

## Knowledge (OKF v0.3)

- Read `okf/index.md` first before changing code or docs.
- Follow OKF v0.3 (`okf_version: "0.3"` in `okf/index.md`; `type` required in concept frontmatter).
- Update supported facts in place. Preserve provenance and verification history; use OKF deprecation with a successor when retiring or moving a concept. Never create or append to `log.md`.
- Public repo: never commit private paths, internal hosts, emails, or secrets.
