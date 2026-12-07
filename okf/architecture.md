---
type: Architecture
description: Module layout and data flow of the BookmarkMind extension as of commit d641256.
tags: [architecture, mv3, extension]
generated: { by: claude-code, at: 2026-12-07 }
---

# Architecture

Source of truth is commit `d641256`. The current HEAD has no source files.

## Flow

1. The categorizer reads the `chrome.bookmarks` tree (`features/ai/categorizer.js`) and processes it in batches driven by a `chrome.alarms` loop (`process_categorization_batch`).
2. `aiProcessor.js` enriches each batch with live page titles by fetching bookmark URLs (`_enrichBatchWithTitles`), then hands requests to `chatOrchestrator.js`.
3. The orchestrator tries providers in user order and moves to the next on any error. On HTTP 429 it also cools that provider off for 5 minutes.
4. `lib/providers/adapter.js` builds OpenAI-compatible requests and normalizes responses.
5. Bookmarks are moved by several paths: `categorizer.js` calls `chrome.bookmarks.move` directly, and `bookmarkService.js`, `folderConsolidator.js` and `folderManager.moveBookmarksToFolders` also move bookmarks. `snapshotManager.js` records undo state.

## Provider layer

- `registry.js`: catalog of 13 built-in providers.
- `keyStore.js`: AES-GCM key encryption in `chrome.storage.sync`.
- `modelDiscovery.js`: `/models` cache in `chrome.storage.local`, 24h TTL.

## Entry points (manifest)

- Service worker: `features/core/background.js` (module).
- Popup: `features/dashboard/dashboard.html`.
- Options: `features/settings/settings.html`.
- Permissions: bookmarks, storage, activeTab, tabs, notifications, alarms; host `<all_urls>`.
