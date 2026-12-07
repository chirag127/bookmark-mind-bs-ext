---
type: Architecture
description: Module layout and data flow of the BookmarkMind extension as of commit d641256.
tags: [architecture, mv3, extension]
generated: { by: claude-code, at: 2026-12-07 }
---

# Architecture

Source of truth is commit `d641256`. The current HEAD has no source files.

## Flow

1. The categorizer reads the `chrome.bookmarks` tree in batches (`features/ai/categorizer.js`).
2. `aiProcessor.js` hands requests to `chatOrchestrator.js`.
3. The orchestrator picks providers in user order. On HTTP 429 it cools a provider off for 5 minutes.
4. `lib/providers/adapter.js` builds OpenAI-compatible requests and normalizes responses.
5. `features/bookmarks/folderManager.js` applies folder moves. `snapshotManager.js` records undo state.

## Provider layer

- `registry.js`: catalog of 13 built-in providers.
- `keyStore.js`: AES-GCM key encryption in `chrome.storage.sync`.
- `modelDiscovery.js`: `/models` cache in `chrome.storage.local`, 24h TTL.

## Entry points (manifest)

- Service worker: `features/core/background.js` (module).
- Popup: `features/dashboard/dashboard.html`.
- Options: `features/settings/settings.html`.
- Permissions: bookmarks, storage, activeTab, tabs, notifications, alarms; host `<all_urls>`.
