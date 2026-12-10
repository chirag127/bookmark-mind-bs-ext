---
type: Architecture
description: Module layout, manifest entry points, and runtime data flow of BookmarkMind.
tags: [architecture, mv3, extension]
generated: { by: claude-code, at: 2026-12-10 }
verified: 2026-12-10
---

# Architecture

## Flow

1. The categorizer reads the `chrome.bookmarks` tree (`extension/features/ai/categorizer.js`) and processes it in batches driven by a `chrome.alarms` loop (`process_categorization_batch`).
2. `extension/features/ai/aiProcessor.js` enriches each batch with live page titles by fetching bookmark URLs (`_enrichBatchWithTitles`), then hands requests to `chatOrchestrator.js`.
3. `chatOrchestrator.js` tries providers in user order and moves to the next on error. On HTTP 429 it also cools that provider off for 5 minutes.
4. `extension/lib/providers/adapter.js` builds OpenAI-compatible requests and normalizes responses.
5. Bookmarks are moved via `categorizer.js`, `bookmarkService.js`, `folderConsolidator.js`, and `folderManager.js`. `snapshotManager.js` records undo snapshots before moves.

## Provider layer

- `extension/lib/providers/registry.js`: catalog of 13 built-in providers.
- `extension/lib/providers/keyStore.js`: AES-GCM key encryption in `chrome.storage.sync`.
- `extension/lib/providers/modelDiscovery.js`: `/models` cache in `chrome.storage.local` (24h TTL).

## Entry points (extension/manifest.json)

- Service worker: `features/core/background.js` (ESM module).
- Popup: `features/dashboard/dashboard.html`.
- Options: `features/settings/settings.html`.
- Permissions: `bookmarks`, `storage`, `activeTab`, `tabs`, `notifications`, `alarms`; host `<all_urls>`.
