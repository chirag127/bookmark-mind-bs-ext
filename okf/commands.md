---
type: Reference
description: package.json scripts for BookmarkMind and what healthy output looks like.
tags: [commands, jest, biome]
generated: { by: claude-code, at: 2026-12-07 }
---

# Commands

Scripts come from `package.json` in commit `d641256`. None were run here: the current working tree has no source. Healthy output below is [GUESS] based on the tools.

| Command | Purpose | Healthy output |
|---|---|---|
| `pnpm test` | Jest on `tests/features/lib/providers` | Jest summary ending in `Tests: N passed` |
| `pnpm run test:providers` | Same as `pnpm test` | Same as `pnpm test` |
| `pnpm run test:watch` | Jest in watch mode | Re-runs on file change |
| `pnpm run test:all` | All Jest tests | Same, all suites pass |
| `pnpm run test:coverage` | Jest with coverage | Pass summary plus coverage table |
| `pnpm run lint` | `biome lint ./extension` | `Checked N files` with no errors |
| `pnpm run lint:fix` | `biome lint --write ./extension` | Fixes applied, no remaining errors |
| `pnpm run format` | `biome format --write ./extension` | Files formatted |
| `pnpm run format:check` | Biome format check | No diff reported |
| `pnpm run check` | Biome check with `--write` | Files fixed, no remaining errors |
| `pnpm run package` | `scripts/package.mjs` | Writes `dist/bookmarkmind-v<version>.zip` |
| `pnpm run package:cws` | Same as `package` | Same as `package` |
| `pnpm run docs` | `scripts/gen-docs.mjs` | Regenerates provider tables between AUTOGEN markers |
| `pnpm run site` | `scripts/build-site.mjs` | Builds the landing site |
| `pnpm run screenshots` | `scripts/screenshots.mjs` | Captures listing screenshots with headless Chrome |
| `pnpm run build` | No-op | Prints `No build process needed - pure vanilla JS extension` |

Tests set `NODE_OPTIONS=--experimental-vm-modules` through cross-env because the package is ESM.
