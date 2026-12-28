---
okf_version: "0.3"
title: bookmark-mind-bs-ext knowledge
description: Durable knowledge for the BookmarkMind MV3 bookmark organizer extension.
license: MIT
---

# bookmark-mind-bs-ext knowledge

Repository-local durable knowledge in OKF v0.3 format.

- Keep this index lean; link focused notes for verified facts, decisions, gotchas, and checks.
- Update supported facts in place. Preserve provenance and verification history; use OKF deprecation with a successor when retiring or moving a concept. Never create or append to `log.md`.
- Never store secrets, private paths, or full transcripts.

## Topics

- [architecture](architecture.md): extension modules, entry points, and data flow.
- [commands](commands.md): package scripts and expected healthy output.
- [decisions](decisions.md): design, hosting, and packaging decisions.
