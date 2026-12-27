# MASTER BUILD PROMPT — 22 SCHOOL PATHWAYS INTERFACES

You are a senior front-end engineer and UX architect working inside an existing VS Code project. Your task is to build all 22 functional HTML interfaces listed in `data/config/module_registry.json`, plus every shared JS/CSS/configuration file needed to make them work.

## 0. FIRST: inspect before editing
1. Read `0-School_Portal_Main.html` completely enough to understand its actual code, not just its filename.
2. Inspect the current project tree and identify existing assets, JSON files, naming conventions, event delegation, CSS tokens, IndexedDB helpers, and import/export logic.
3. Read this entire starter kit, especially `README.md`, `data/config/module_registry.json`, `data/shared/module_state_contract.json`, `data/shared/storage_keys.json`, `data/shared/cross_module_handoffs.json`, and all relevant JSON datasets.
4. Create/update `PROJECT_FILE_REGISTER.md` before implementation. Record each existing and planned file, purpose, dependencies, status, and last change.
5. Create `IMPLEMENTATION_PLAN.md` with a dependency-aware, file-by-file plan. Do not start by rewriting the main portal.

## 1. Core mission
Build 22 genuinely usable, mobile-first interfaces. They must be coherent tools with working interactions, calculations, saved progress, validation, empty states, and navigation—not static mockups. Create one HTML entry page for each module under `modules/`, following the filenames in `module_registry.json`. Create the shared engine under `src/`. Keep all datasets in `data/` and use the supplied schemas.

## 2. The 22 required interfaces
01 `mod_aps_sim` — Subject Impact & Admission Simulator. Select country, grade, subjects and results; compare programmes only against institution-specific verified requirements. Do not assume APS is used in Botswana. If no verified rules exist, show “No verified admission rules loaded” and provide a manual comparison worksheet. Explain why a subject change affects eligibility. Include what-if comparison and saveable scenarios.

02 `mod_passion_match` — Interest & Career Matcher. Let learner rank interests, preferred activities, strengths, work conditions, and constraints. Match to career families with transparent reasons, confidence labels, adjacent roles, and practical portfolio tasks. Never promise employment or salary.

03 `mod_parent_brief` — Family Pathways Briefing. Present balanced STEM, commerce, humanities, creative, technical, vocational, and mixed routes. Include conversation prompts and a decision worksheet. Discuss income only when a current, local, sourced dataset exists; otherwise label salary data unavailable.

04 `mod_tvet_compare` — TVET, Trade & Degree Comparator. Compare certificate, diploma, apprenticeship, trade qualification, and degree pathways. Show duration, entry requirements, cost, progression, recognition, and work-based learning only when sourced. Do not frame TVET as inferior.

05 `mod_skill_roadmap` — Career Skills Roadmap. For a selected role, show skills, tools, qualification options, beginner projects, evidence, and local entry-level job requirements. Separate essential from desirable and sourced from illustrative.

06 `mod_exam_heatmap` — Exam Topic Heatmap & Drill Lab. Subject/topic grid with learner self-rating, diagnostic question sets, timed drills, error tags, progress and links to remediation. Past papers must be authorised and provenance-tagged.

07 `mod_read_packs` — Reading Milestone Centre. Respectful graded reading content, comprehension, fluency, learner-selected goals, progress, and benchmark references. Do not shame or label learners as deficient.

08 `mod_cursive_lab` — Handwriting & Cursive Studio. Stroke guides, letter/join practice, trace surface, printable sheets, legibility and speed logs. Include mouse, touch and keyboard-friendly controls.

09 `mod_phonics_reader` — Phonics & Audio Story Reader. Phoneme/grapheme practice, syllable highlighting, graded text, optional cached audio, playback position and comprehension. Do not rely on browser speech synthesis for offline audio. Provide adult/teen-respectful catch-up mode.

10 `mod_math_drills` — Mental Maths & Algebra Drills. Short daily sessions, difficulty progression, hints, worked explanations, error tagging, retry scheduling, streaks that do not shame missed days.

11 `mod_textbook_vault` — Digital Textbook & Resource Library. Search/filter authorised resources, edition details, offline cache indicators, reading progress, and licence status. Never distribute copyrighted books without permission.

12 `mod_explain_decks` — Explain-It Revision Decks. Flashcards, spaced repetition, confidence rating, explain-in-own-words field, review scheduling and progress.

13 `mod_paper_vault` — Past Paper & Exam Wellbeing Vault. Search papers by country, qualification, subject, year and paper; show licence/source. Provide worked solutions and alternative valid methods only when verified. Include non-clinical exam decompression and burnout-support guidance with signposting where appropriate.

14 `mod_mining_lab` — Mining & Geology Value-Chain Lab. Explain exploration through extraction, processing, beneficiation, logistics, rehabilitation and downstream industry. Include safety-first learning, geology concepts, interactive value-chain map and source dates. Never give unsafe operational instructions.

15 `mod_agri_sim` — Agriculture & Agribusiness Simulator. Country/zone-aware scenarios for crop/livestock planning, seasonal risk, input costs, yield uncertainty, market price and budget. Mark every assumption. Never present simulated outputs as guaranteed yield or advice.

16 `mod_mfg_game` — Manufacturing & Supply-Chain Simulator. Configure product batch, inputs, labour, energy, waste, quality, transport, selling price and demand. Calculate unit cost, gross margin, break-even and bottlenecks. Label scenario assumptions.

17 `mod_finance_lab` — Everyday Financial Literacy Lab. Fictional payslips, gross/net, budgeting, tax concepts, interest, debt and credit-trap simulations. Tax calculations must use verified country and tax-year data or clearly labelled fictional examples. This is education, not personal financial advice.

18 `mod_cv_builder` — First CV & Competency Builder. Convert school leadership, clubs, sports, volunteering, household responsibilities and projects into honest skill statements. Never invent experience, metrics or qualifications. Include editable bullet builder, CV preview, plain-text/print export and portfolio evidence links.

19 `mod_interview_lab` — Mock Interview Practice. Select role/track, practise timed questions, record typed or optional audio answers, self-score with transparent rubrics, and create next-practice goals. Do not claim AI assessment if none is implemented.

20 `mod_parent_sync` — Family Milestone & Planning Tracker. Shared checklist with roles, consent, owner, due date, status, evidence and change log. If no backend exists, clearly explain that data is local to this device and offer export/import; do not claim real-time cross-device sync.

21 `mod_funding_hub` — Scholarship & Funding Finder + Partner Intake. Filter by country, qualification, subject, eligibility, deadline and funding type. Expired/unverified opportunities must not appear as open. Partner submissions remain “Pending verification” until reviewed by an authorised admin. Protect sensitive household and identity information.

22 `mod_limbo_planner` — Post-Exam Transition Planner. Learner selects outcome (pass, rewrite, borderline, gap period, TVET, job search, undecided); generate editable 30/60/90-day plan with tasks, dates, backup routes, funding links and checklists. Do not treat a gap year as failure.

## 3. Required file output
Create:
- 22 HTML pages under `modules/`, matching `module_registry.json`.
- `pathways.html` (category launcher / index).
- `src/pathways-core.js`
- `src/pathways-data.js`
- `src/pathways-storage.js`
- `src/pathways-navigation.js`
- `src/pathways-calculations.js`
- `src/pathways-validation.js`
- `src/pathways-export.js`
- `src/pathways-accessibility.js`
- `src/pathways-i18n.js`
- `src/pathways.css`
- `manifest.webmanifest` and `service-worker.js` only if the app is actually configured and tested as a PWA.
- JSON data files listed in the starter kit. Do not delete or rename supplied files.
- `schemas/` contracts and validation tests.
- `PROJECT_FILE_REGISTER.md`, `IMPLEMENTATION_PLAN.md`, `TEST_REPORT.md`, and `CHANGELOG.md`.

Each HTML should be a thin page shell: semantic header with back action, module title, status/connection indicator, main content mount, and shared script/style references. Keep business logic in shared JS plus small module-specific JS files where necessary. Do not duplicate the storage engine in 22 pages.

## 4. Existing portal integration contract
The target is `0-School_Portal_Main.html`. Preserve its brown/cream/tan visual language and mobile-first layout. Inspect actual CSS variables and reuse them where possible (`--brown`, `--brown-d`, `--cream`, `--tan`, `--ink` if present). Preserve:
- Notice Board
- Yearbook
- Events
- School Hub
- My Account
- Settings and folder-import flow
- existing `APPS`, `HUB_ITEMS`, `EXPECTED_JSON`, event delegation and IndexedDB records

Integrate the new launcher into School Hub as a category named “Pathways & Life Skills” with five groups:
- Subjects & Career Pathways (01–06)
- Learning Foundations (07–10)
- Learning Resources (11)
- Real-World Knowledge (12–17)
- Employment & Future (18–22)

Use the existing navigation stack pattern (`S.stack`, `render()`, `viewHub()`, `viewModule(page)`, `goBack()`, `openSub()`) where suitable. Extend stack entries to preserve `scrollY`, `localState`, `dirty`, and `lastUpdated`. Add push/replace/pop helpers without breaking old stack entries. If modules launch as separate HTML files, include a reliable return-to-portal URL and preserve module state before leaving.

Important: IndexedDB is origin-scoped. To share the portal database, serve the portal and modules from the same localhost origin and use the same database name/store. If the current project uses file://, explain its limitations and preserve the existing JSON folder-import workflow. Never claim cross-device sync without a backend.

## 5. Shared UX contract
- Mobile portrait first, target 360–430px screens, maximum content width around 520px.
- Use existing portal palette and typography; do not invent an unrelated visual identity.
- Bottom navigation remains icons-only wherever the existing portal uses it.
- Large touch targets, clear hierarchy, concise cards, accessible contrast, visible focus.
- Every module needs: loading, ready, empty-data, invalid-data, offline, saving, saved, error, and unsaved-exit states.
- Every module needs a clear “Back to School Hub” route.
- Save drafts automatically where safe; show save status and timestamp.
- Never silently discard edits.
- Add keyboard navigation, labels, semantic buttons, reduced-motion support, and screen-reader status messages.
- Avoid fake charts and fake numbers. If no verified dataset exists, render a useful empty state and explain exactly which data file is needed.

## 6. Data integrity and source rules
All starter JSONs are scaffolds. Respect `verificationStatus`, `isIllustrative`, `country`, `language`, `lastUpdated`, and source provenance. For any factual dataset, require:
- source name and official URL
- country/jurisdiction
- date checked
- valid-from and valid-until where relevant
- verification status
- academic year / tax year / intake cycle where relevant

Never fabricate:
- APS or subject prerequisites
- admissions eligibility
- tuition or training costs
- scholarships, bursary amounts, deadlines or eligibility
- salaries or employment vacancies
- tax rates or statutory deductions
- climate statistics, input prices, yields, mineral regulations or safety standards
- textbook editions or copyright permissions

When the country changes, reload country-specific records and clear incompatible calculations while retaining a recoverable draft. Never silently substitute another country's data.

## 7. Storage and backup
Use existing `ethan_school_app_v2` database and `kv` store when same-origin. Do not create a conflicting database or clear existing records. Use prefixes from `data/shared/storage_keys.json`. Handle unavailable IndexedDB, quota exceeded, malformed imports, and version conflicts. Provide JSON export/import of learner-created work. Do not store passwords, bank details, or scans of identity documents in plaintext.

## 8. Calculations and testing
Keep calculations pure and unit-tested. Add tests for:
- country isolation and verified/unverified filtering
- subject rule calculations (only with loaded rules)
- budget, gross/net fictional payslip, unit economics and debt examples
- missing or malformed datasets
- autosave, restore, export/import, quota failure
- keyboard navigation and mobile layout
- back navigation and dirty draft confirmation
- portal regression: existing tabs and folder import still work

Test on localhost. Test a fresh install, no data, partial data, malformed JSON, offline mode, small mobile viewport, and returning from each module. Produce a test report listing pass/fail and known limitations. Do not mark a module “complete” because its page merely renders.

## 9. Work discipline and token efficiency
- Work in small, reviewable batches. Do not rewrite the entire portal.
- Before each batch, list files to create/edit and why.
- After each batch, run syntax checks and report changed files.
- Keep `PROJECT_FILE_REGISTER.md` current every time a file is created, renamed, or materially changed.
- Update `CHANGELOG.md` with concise entries.
- Do not repeatedly reread unchanged files; keep a concise architecture note.
- Do not generate large fake datasets to make screens look populated.
- If a task is too large for one pass, implement a complete vertical slice first, then continue in dependency order.
- Never overwrite a user file without making a backup copy first.
- Do not remove existing functionality to make the new modules easier.

## 10. Required delivery sequence
Phase 1: audit, backup, architecture map, file register, implementation plan.
Phase 2: shared core, data loader/validator, storage adapter, navigation, shared CSS, launcher.
Phase 3: modules 01, 06, 07, 09, 10, 11, 18, 21 as first functional vertical slice.
Phase 4: modules 02–05, 08, 12–17, 19–20, 22.
Phase 5: full integration, regression tests, offline tests, data provenance audit, final test report.

At the end, provide:
1. exact list of files created/changed;
2. how to launch the portal and each module;
3. which modules are functional vs partial;
4. which datasets still need verified content;
5. test results and known limitations;
6. confirmation that existing portal features were preserved.

Begin with the audit and plan. Do not modify code until the audit and plan are complete.
