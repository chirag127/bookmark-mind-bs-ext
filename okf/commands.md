---
type: Reference
description: Verified package.json scripts for BookmarkMind and their healthy output.
tags: [commands, jest, biome, pnpm]
generated: { by: claude-code, at: 2026-12-10 }
verified: 2026-12-10
---

# Commands

Verified on `main` (Node 26, pnpm 12, Biome 1.9.4, Jest 30).

| Command | Purpose | Healthy output |
| --- | --- | --- |
| `pnpm run build` | No-op build check | `No build process needed - pure vanilla JS extension` |
| `pnpm run lint` | `biome lint ./extension` | `Checked 26 files in <N>ms. No fixes applied.` |
| `pnpm test` | Jest provider tests (`tests/features/lib/providers`) | `Test Suites: 3 passed, 3 total`, `Tests: 37 passed, 37 total` |
| `pnpm run test:providers` | Alias for `pnpm test` | Same as `pnpm test` |
| `pnpm run test:all` | Full Jest suite | Pre-existing failures in 13 legacy suites under Jest 30 ESM; provider suite passes |
| `pnpm run format:check` | `biome format ./extension` | Exits 0 with no format diffs |
| `pnpm run check` | `biome check --write ./extension` | Formats and lints `./extension` in place |
| `pnpm run package` | `node scripts/package.mjs` | Writes `dist/bookmarkmind-v1.2.0.zip` (~0.16 MB) |
| `pnpm run docs` | `node scripts/gen-docs.mjs` | Regenerates provider/permission blocks between AUTOGEN markers |
| `pnpm run site` | `node scripts/build-site.mjs` | Builds legacy local static preview in `public/` |

## CI

`.github/workflows/ci.yml` delegates to `chirag127/workflows/.github/workflows/ci-browser-ext.yml@main`, which runs `pnpm install --no-frozen-lockfile --ignore-scripts`, `lint`, `typecheck` (if present), and `build`.
`.github/workflows/prerelease.yml` packages `extension/` into `dist/bookmarkmind-v<version>.zip` and updates the rolling `prerelease` GitHub Release on pushes to `main`.
