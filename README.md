# BookmarkMind

BookmarkMind is a Manifest V3 browser extension. It sorts your bookmarks into folders using an OpenAI-compatible LLM. You bring your own API key.

## Repository state

Commit `eb77e57` ("chore: sync before VM migration") removed the tracked source files, and later commits only add docs, so `HEAD` has no source. The full extension source is in commit `d641256`. To work on the code, restore only the source paths:

```sh
git restore --source=d641256 -- extension scripts tests docs examples package.json pnpm-workspace.yaml biome.json jest.config.cjs
```

Do not run `git restore --source=d641256 -- .`: it would overwrite this `README.md` with the older `d641256` version.

Everything below describes the source in `d641256`.

## What it does

- Reads the `chrome.bookmarks` tree and sends batches to an LLM.
- Supports 13 built-in OpenAI-compatible providers and custom endpoints.
- Moves on to the next provider when a request fails. HTTP 429 also puts that provider on a 5-minute cool-off.
- Encrypts API keys with AES-GCM before storing them in `chrome.storage.sync`.
- Takes a snapshot before moving bookmarks, so you can undo.

## Install (unpacked)

1. Open `chrome://extensions/` and turn on Developer mode.
2. Click Load unpacked and select the `extension/` directory.

## Configuration

1. Open the extension Options page.
2. Under AI Providers, add a preset or a custom OpenAI-compatible URL.
3. Paste your API key (localhost providers need none), save, and test.
4. Refresh models, then order providers. The top one is tried first.
5. In the popup, click Sort Bookmarks Now. The popup also has Bulk Categorize Selected and Re-organize All.

## Develop and test

Requires Node 20 or newer [VERIFIED: `engines.node` is `>=20.0.0` in `d641256`]. Scripts below use pnpm [GUESS: no `packageManager` field]; `d641256` has no lockfile (only `pnpm-workspace.yaml`), so installs are not reproducible and npm compatibility is unverified.

```sh
pnpm install
pnpm test            # provider registry, adapter, keyStore tests (Jest)
pnpm run test:all    # all Jest tests
pnpm run check       # Biome lint and format, writes fixes
pnpm run package     # ZIP for the Chrome Web Store
pnpm run docs        # regenerate provider tables from registry.js
```

## Project layout

```
extension/
  manifest.json            MV3 manifest
  lib/providers/           registry, adapter, keyStore, modelDiscovery
  features/ai/             categorizer, categoryGrouper, chatOrchestrator, aiProcessor,
                           learningService, modelComparisonService
  features/analytics/      analyticsService, benchmarkService, performanceMonitor
  features/bookmarks/      bookmarkService, folderManager, folderConsolidator,
                           folderInsights, snapshotManager
  features/core/           background service worker, redirectResolver
  features/dashboard/      popup UI and folder-insights page
  features/settings/       options, analytics and model-comparison pages
scripts/                   package, gen-docs, build-site, screenshots
tests/features/            Jest tests; tests/manual/ holds debug pages
examples/                  redirect_resolver_usage.js
docs/                      provider, privacy, publishing docs and site
*.md (root)                user guides: INSTALLATION, TROUBLESHOOTING, SECURITY, PERMISSIONS,
                           ADVANCED_SETTINGS, LEARNING_SYSTEM, MODEL_COMPARISON, and others
```

## Knowledge

See [okf/index.md](okf/index.md).

## License

MIT.
