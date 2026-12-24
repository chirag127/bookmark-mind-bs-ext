# BookmarkMind

BookmarkMind is a Manifest V3 browser extension. It sorts your bookmarks into folders using an OpenAI-compatible LLM. You bring your own API key.

Project page and privacy policy: <https://browser-extensions-buj.pages.dev/bookmark-mind/>

## What it does

- Reads the `chrome.bookmarks` tree and sends batches to an LLM.
- Supports 13 built-in OpenAI-compatible providers and custom endpoints.
- Moves on to the next provider when a request fails. HTTP 429 also puts that provider on a 5-minute cool-off.
- Encrypts API keys with AES-GCM before storing them in `chrome.storage.sync`.
- Takes a snapshot before moving bookmarks, so you can restore an earlier state. If any deletion, creation, or parent lookup fails, restoration is reported as incomplete with counts and errors. Bookmarks may already have changed; there is no automatic rollback or retry.

## Install (unpacked)

1. Clone this repository or download the prerelease ZIP from GitHub Releases.
2. Open `chrome://extensions/` and turn on Developer mode.
3. Click **Load unpacked** and select the `extension/` directory.

## Configuration

1. Open the extension Options page.
2. Under AI Providers, add a preset or a custom OpenAI-compatible URL.
3. Paste your API key (localhost providers need none), save, and test.
4. Refresh models, then order providers. The top one is tried first.
5. In the popup, click **Sort Bookmarks Now**. The popup also has Bulk Categorize Selected and Re-organize All.

## Develop and test

Requires Node 20 or newer (`engines.node: ">=20.0.0"`).

```sh
pnpm install
pnpm run build       # no-op; plain vanilla JS extension
pnpm run lint        # Biome lint on ./extension
pnpm test            # Jest provider suite (registry, adapter, keyStore)
pnpm run check       # Biome lint and format with --write
pnpm run package     # ZIP for the Chrome Web Store in dist/
pnpm run docs        # regenerate provider tables from registry.js
```

## Project layout

```text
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
docs/                      provider, privacy, and publishing docs
okf/                       repository knowledge bundle (OKF v0.3)
*.md (root)                user guides: INSTALLATION, TROUBLESHOOTING, SECURITY, PERMISSIONS,
                           ADVANCED_SETTINGS, LEARNING_SYSTEM, MODEL_COMPARISON, and others
```

## Knowledge

See [okf/index.md](okf/index.md).

## License

MIT. See [LICENSE](LICENSE).
