# School Pathways — 22 Module Starter Kit

## What this is
A structured starter data pack and implementation contract for adding 22 learner, parent, career, financial-literacy, and post-exam interfaces to the existing `0-School_Portal_Main.html` school portal.

## Important architecture decision
Build the 22 interfaces as individual HTML entry pages under `modules/`, but use one shared application engine in `src/`. Do not copy/paste 22 separate storage, navigation, validation, and UI engines. The existing portal remains the host and must not be rewritten wholesale.

Recommended structure:
- `modules/` — 22 HTML entry pages, one per module.
- `src/pathways-core.js` — shared state, module registry loading, UI helpers.
- `src/pathways-storage.js` — IndexedDB adapter; reuse `ethan_school_app_v2` / `kv` where running on the same origin.
- `src/pathways-data.js` — JSON loading, validation, country selection, provenance checks.
- `src/pathways-navigation.js` — back, route, dirty-draft guard, cross-module handoffs.
- `src/pathways-calculations.js` — pure calculations (APS only where configured; budget, unit-cost, debt examples).
- `src/pathways-accessibility.js` — keyboard, focus, contrast, reduced motion helpers.
- `src/pathways.css` — shared visual styles, inheriting portal theme tokens.
- `data/` — JSON datasets grouped by domain.
- `schemas/` — JSON Schema contracts.
- `docs/` — build plan, file register, test checklist, prompt.

## Run locally
Use VS Code Live Server or another localhost static server. A `file://` launch may block fetch() of JSON and ES modules. Do not claim full offline support until the app is tested on localhost and then as an installed PWA. If the parent portal already uses a folder-import system, provide a compatible import path for JSON datasets.

## Data truth rules
All datasets are starter structures. No current admissions, scholarship, salary, job vacancy, tax, textbook licensing, mining regulation, climate, or institutional requirements are asserted as verified. Keep `verificationStatus` and source provenance visible in data and UI. Never use one country's rules in another country's profile. Do not make up missing data.

## Existing portal integration
The existing main portal is a mobile-first single-file app with a brown/cream/tan visual identity, bottom navigation, `S.stack`, `render()`, `viewHub()`, `viewModule(page)`, `APPS`, `HUB_ITEMS`, and IndexedDB database `ethan_school_app_v2` / `kv`. The AI must inspect the actual file before editing. Preserve Notice Board, Yearbook, Events, School Hub, My Account, Settings, existing imports, and all existing data keys.
