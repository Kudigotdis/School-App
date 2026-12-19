# Project

Static mobile-first HTML/CSS/JS school app suite. No framework, no build step, no package manager, no backend.

Root files:
- `index.html` — launcher with 3 accordion cards
- `School_View.html` — school directory
- `0-School_Portal_Main.html` — school portal

Data is stored in IndexedDB and loaded from user-selected JSON files.

# Rules

- Do not guess APIs, methods, file names, JSON schemas, or field names. If unsure, search the repo or ask.
- Read a file before editing it. Do not re-read files that have not changed.
- Read only the minimum lines needed. Prefer targeted search over whole-file reads.
- Make minimal, targeted edits scoped to the request. Do not refactor, rename, reformat, or add unrequested features.
- Preserve existing IDs, class names, data attributes, and behavior unless the task requires changing them.
- Do not add dependencies, libraries, build tools, or frameworks.
- Never add arrows, chevrons, or expand indicators to the launcher accordion. This is a hard requirement.
- Update `PROJECT_FILES.md` whenever any file/folder is added, renamed, moved, deleted, or edited: adjust tally/counts, add/remove/move entries, and update the affected file purpose/impact.
- Reply only with what changed and what you checked. No greetings, no praise, no long recaps.
- Before finishing, verify by opening the affected HTML in a browser or checking the relevant code path. Report what you actually checked.
- If a change is not verifiable, say so instead of claiming it works.
- Keep this file short. Move detailed notes to `docs/` only if truly needed.

# Style

- Vanilla JavaScript in inline `<script>` blocks.
- System font stack; no external fonts or libraries.
- Mobile-first layout, max-width around 520px, safe-area padding for notched phones.