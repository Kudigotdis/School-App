# School Arena — cleanup notes

## Folder (flat, one folder)
- school_arena_main.html   the single page: browse, confirm, schedule, scorecards, standings, roles, activity info/rules, registration and Data files
- (activities_about.html was removed; everything it did now lives in school_arena_main.html)
- activities_info.json     single activity catalogue (normalised by normalise-catalogue.js)
- schools.json             school list by schoolId (generated from ../data/botswana_all_schools.js by extract-schools.js, plus the SCH-ETHAN test school)
- shared-store.js          legacy shared IndexedDB store (school_arena_v3); not loaded by any page
- competition-types.js     competition formats (not loaded by any page)
- scorecard-engine.js      scorecard templates (not loaded by any page)
- scorecard-sample-data.json  reference examples only; not loaded by the app
- normalise-catalogue.js, extract-schools.js  one-off tools (keep for reference)

## Removed
- scorecard-formats.json (duplicate of scorecard-engine.js)
- Inline ACTIVITIES lists and the page activities_about.html (school_arena_main.html keeps an embedded catalogue only as an offline fallback)
- FILE_SCHOOLS in school_arena_main.html (moved to schools.json)
- TEAM-CHESS (use CLB-CHESS)
- ACT- prefixed IDs (use the IDs in activities_info.json)

## ID rules
- Canonical IDs are the ones in activities_info.json.
- Old ACT-X becomes X. Two exceptions: ACT-TEAM-HANDBALL becomes TEAM-HANDBALL; ACT-ULTIMATE becomes ULTIMATE-FRISBEE.
- Schools are referenced by schoolId only. Names repeat, so never match by name.

## Team record (shared-store.js)
id, activityId, schoolId, name, ageGroup, gender, coachId or coachName, venue, days[], time, status ('pending' | 'active'), players[], coaches[], logo, gallery[], seeking, createdAt.
Schools are no longer stored in the shared state; they come from schools.json.

## Registration path
- Team, club and society registration happens in school_arena_main.html (activity → Create team wizard, coaches and administrators; learners apply from the activity Teams tab).
- school_arena_main.html stores everything itself (IndexedDB school_arena_v7 / kv / state). shared-store.js is no longer loaded.
- New teams created in the wizard go live straight away; learners at that school vouch and applications wait for approval.

## Not built (by decision)
- Coach commission, school fees and payment: excluded pending legal and governance review.
- Student vouching, ratings, Arena Ladder and national stages: fields reserved, screens later.

## Open items
- Zimbabwe schools list: not yet supplied (Zimbabwe term dates are in the plan).
- Botswana and Zimbabwe term dates: marked provisional.
- Creating teams is not PIN-gated beyond the Roles sign-in. Applications and new clubs wait for admin approval.
- Coach registration uses a free-text coach name for now. The main app will match it to staff in the rebuild.

## Results and scorecards (Part 3)
- Scorecards are built inside school_arena_main.html (periods, sets, rubric, total, showcase). scorecard-engine.js is kept for reference only.
- A coach records a scorecard only for a fixture their team is in. The other team's coach or the administrator confirms it. The administrator publishes immediately.
- Coaches choose "My team" in Roles. The choice is stored on the device.
- Friendlies and showcases do not count for standings.
- Known limitation: multi-team athletics meets are summarised by the first two team names only.
- Known limitation: scorecard-engine.js (not loaded) still uses some old activity IDs (for example TEAM-CHESS). The normaliser report lists them; fix in the next drop.
