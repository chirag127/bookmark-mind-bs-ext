# BookmarkMind

BookmarkMind is a Manifest V3 browser extension. It sorts your bookmarks into folders using an OpenAI-compatible LLM. You bring your own API key.

## Repository state

The current `HEAD` removed the tracked source files (commit `eb77e57`, "chore: sync before VM migration"). The full extension source is in commit `d641256`. To work on the code, restore it from that commit, for example `git restore --source=d641256 -- .`.

Everything below describes the source in `d641256`.

## What it does

- Reads the `chrome.bookmarks` tree and sends batches to an LLM.
- Supports 13 built-in OpenAI-compatible providers and custom endpoints.
- Falls back to the next provider on rate limits (5-minute cool-off on HTTP 429).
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
5. In the popup, click Categorize All Bookmarks.

## Develop and test

Requires Node 20 or newer. Package manager: pnpm (npm also works).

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
  features/ai/             categorizer, chatOrchestrator, aiProcessor, learning
  features/bookmarks/      bookmark, folder, snapshot services
  features/core/           background service worker, redirect resolver
  features/dashboard/      popup UI
  features/settings/       options page UI
scripts/                   package, gen-docs, build-site, screenshots
tests/features/            Jest tests; tests/manual/ holds debug pages
docs/                      provider, privacy, publishing docs and site
```

## Knowledge

See [okf/index.md](okf/index.md).

## License

MIT.
